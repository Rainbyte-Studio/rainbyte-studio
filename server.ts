import 'dotenv/config';
import crypto from 'node:crypto';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  INQUIRY_RECIPIENT_EMAIL,
  isValidWebhookDestinationUrl,
  processServerInquirySubmission,
} from './src/utils/inquirySubmission.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Computes an HMAC-SHA256 signature (`v1=<hex>`) over `<timestamp>.<payloadJson>`
 * for authenticated Yillee CRM webhook ingestion.
 */
function signWebhookPayload(
  payloadJson: string,
  secret: string,
  timestamp: string
): string {
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(`${timestamp}.${payloadJson}`);
  return `v1=${hmac.digest('hex')}`;
}

/**
 * Extracts the non-spoofable client IP address behind the single trusted Nginx / Cloud Run reverse proxy hop.
 */
function resolveTrustedClientIp(req: Request): string {
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  if (req.ip) {
    return req.ip;
  }
  return req.socket.remoteAddress || 'anonymous';
}

export async function createAppServer(options?: {
  isProduction?: boolean;
  mountViteInDev?: boolean;
}) {
  const isProduction =
    options?.isProduction ?? process.env.NODE_ENV === 'production';
  const mountViteInDev = options?.mountViteInDev ?? !isProduction;

  const app = express();
  app.disable('x-powered-by');
  // Trust the single local Nginx / Cloud Run reverse proxy hop
  app.set('trust proxy', 1);

  // Apply strict no-store and nosniff headers to all /api/* routes
  app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  // Strict JSON body limit to prevent oversized payload abuse
  app.use('/api', express.json({ limit: '32kb' }));

  // Handle JSON body-parser errors (malformed JSON or >32kb payload) as JSON, never HTML
  app.use(
    '/api',
    (
      err: Error & { status?: number; type?: string },
      _req: Request,
      res: Response,
      next: NextFunction
    ) => {
      if (err.type === 'entity.too.large' || err.status === 413) {
        res.status(413).json({
          ok: false,
          delivered: false,
          deliveryStatus: 'failed',
          inquiryId: '',
          recipientEmail: INQUIRY_RECIPIENT_EMAIL,
          message: 'Inquiry payload exceeds maximum allowed size (32 KB).',
        });
        return;
      }
      if (err instanceof SyntaxError || err.status === 400) {
        res.status(400).json({
          ok: false,
          delivered: false,
          deliveryStatus: 'validation_error',
          inquiryId: '',
          recipientEmail: INQUIRY_RECIPIENT_EMAIL,
          message: 'Malformed JSON request body.',
        });
        return;
      }
      next(err);
    }
  );

  // Inquiry delivery status check endpoint (never exposes secrets)
  app.get('/api/inquiries/status', (_req: Request, res: Response) => {
    const yilleeConfigured = isValidWebhookDestinationUrl(
      process.env.YILLEE_CRM_WEBHOOK_URL
    );
    const emailConfigured = isValidWebhookDestinationUrl(
      process.env.INQUIRY_WEBHOOK_URL
    );
    res.status(200).json({
      ok: true,
      recipientEmail: INQUIRY_RECIPIENT_EMAIL,
      automatedDeliveryConfigured: yilleeConfigured || emailConfigured,
      channels: {
        yilleeCrm: yilleeConfigured,
        emailNotification: emailConfigured,
      },
    });
  });

  app.all('/api/inquiries/status', (_req: Request, res: Response) => {
    res.setHeader('Allow', 'GET');
    res.status(405).json({
      ok: false,
      message: 'Method Not Allowed. Use GET /api/inquiries/status.',
    });
  });

  // Main project inquiry submission endpoint
  app.post('/api/inquiries', async (req: Request, res: Response) => {
    const clientIp = resolveTrustedClientIp(req);

    const result = await processServerInquirySubmission(req.body, clientIp, {
      yilleeWebhookUrl: process.env.YILLEE_CRM_WEBHOOK_URL?.trim(),
      yilleeApiKey: process.env.YILLEE_CRM_API_KEY?.trim(),
      yilleeWebhookSecret: process.env.YILLEE_CRM_WEBHOOK_SECRET?.trim(),
      emailWebhookUrl: process.env.INQUIRY_WEBHOOK_URL?.trim(),
      emailWebhookSecret: process.env.INQUIRY_WEBHOOK_SECRET?.trim(),
      signPayloadFn: signWebhookPayload,
    });

    res.status(result.httpStatus).json(result.body);
  });

  app.all('/api/inquiries', (_req: Request, res: Response) => {
    res.setHeader('Allow', 'POST');
    res.status(405).json({
      ok: false,
      message: 'Method Not Allowed. Use POST /api/inquiries.',
    });
  });

  // Explicit JSON 404 catch-all for any unmatched /api/* route so it NEVER falls through to the SPA HTML fallback
  app.use('/api', (req: Request, res: Response) => {
    res.status(404).json({
      ok: false,
      message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
    });
  });

  if (mountViteInDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  return app;
}

// Start the server when executed directly (`node server.ts` or `tsx server.ts`)
const isDirectExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectExecution) {
  const PORT = Number(process.env.PORT) || 3000;
  createAppServer().then((app) => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Rainbyte Studio server listening on http://0.0.0.0:${PORT}`);
    });
  });
}
