import 'dotenv/config';
import crypto from 'node:crypto';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INQUIRY_RECIPIENT_EMAIL } from './src/utils/inquirySubmission.ts';
import { processServerInquirySubmission } from './src/server/inquirySubmission.ts';
import { loadInquiryDelivery, type InquiryDelivery } from './src/server/inquiryDelivery.ts';
import { getLegacyRedirect, getRouteMeta, renderHeadForRoute } from './src/seo/routeMeta.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function createAppServer(options?: {
  isProduction?: boolean;
  mountViteInDev?: boolean;
  inquiryDelivery?: InquiryDelivery;
}) {
  const isProduction =
    options?.isProduction ?? process.env.NODE_ENV === 'production';
  const mountViteInDev = options?.mountViteInDev ?? !isProduction;

  const delivery = options?.inquiryDelivery ?? loadInquiryDelivery(isProduction);
  const app = express();
  app.disable('x-powered-by');
  const proxyHops = Number(process.env.INQUIRY_TRUST_PROXY_HOPS || 0);
  if (!Number.isSafeInteger(proxyHops) || proxyHops < 0) throw new Error('Invalid inquiry proxy hop count.');
  app.set('trust proxy', proxyHops);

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
    res.status(200).json({
      ok: true,
      recipientEmail: INQUIRY_RECIPIENT_EMAIL,
      automatedDeliveryConfigured: Boolean(delivery),
      channels: { yilleeCrm: Boolean(delivery), emailNotification: false },
    });
  });

  app.all('/api/inquiries/status', (_req: Request, res: Response) => {
    res.setHeader('Allow', 'GET');
    res.status(405).json({
      ok: false,
      message: 'Method Not Allowed. Use GET /api/inquiries/status.',
    });
  });

  app.post('/api/inquiries', async (req: Request, res: Response) => {
    if (!req.is('application/json')) {
      res.status(415).json({ ok: false, message: 'Content-Type must be application/json.' });
      return;
    }
    const result = await processServerInquirySubmission(req.body, req.ip || 'anonymous', delivery);
    if (result.retryAfterSeconds) res.setHeader('Retry-After', result.retryAfterSeconds);
    res.status(result.httpStatus).json(result.body);
  });

  app.post('/api/internal/inquiries/drain', async (req: Request, res: Response) => {
    if (!delivery || !(await delivery.authorizeDrain(req.get('authorization')))) {
      res.sendStatus(401);
      return;
    }
    try {
      await delivery.drain();
      res.sendStatus(204);
    } catch {
      console.error(JSON.stringify({ event: 'inquiry_drain_interrupted' }));
      res.sendStatus(503);
    }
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

  // Retired portfolio URLs move permanently to the Work page.
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const target = getLegacyRedirect(req.path);
    if (target) {
      res.redirect(301, target);
      return;
    }
    next();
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
    // `index: false` so "/" also goes through the route-aware HTML below.
    app.use(express.static(distPath, { index: false }));
    let indexTemplate: string | null = null;
    app.get('*', (req: Request, res: Response) => {
      try {
        indexTemplate ??= fs.readFileSync(path.join(distPath, 'index.html'), 'utf8');
        // Crawlers and link previews do not run JavaScript, so route metadata
        // (title, description, canonical, Open Graph, JSON-LD) is injected here.
        const html = renderHeadForRoute(indexTemplate, getRouteMeta(req.path));
        res.setHeader('Cache-Control', 'no-cache');
        res.type('html').send(html);
      } catch {
        res.sendFile(path.join(distPath, 'index.html'));
      }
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
