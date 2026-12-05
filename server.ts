import 'dotenv/config';
import compression from 'compression';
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
import { loadInquiryDelivery, logOperation, type InquiryDelivery } from './src/server/inquiryDelivery.ts';
import { getLegacyRedirect, getRouteMeta, getRouteStatus, renderHeadForRoute } from './src/seo/routeMeta.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function createAppServer(options?: {
  isProduction?: boolean;
  mountViteInDev?: boolean;
  inquiryDelivery?: InquiryDelivery;
  /** Built client directory (tests point this at a fixture). */
  distPath?: string;
}) {
  const isProduction =
    options?.isProduction ?? process.env.NODE_ENV === 'production';
  const mountViteInDev = options?.mountViteInDev ?? !isProduction;

  const delivery = options?.inquiryDelivery ?? loadInquiryDelivery(isProduction);
  const app = express();
  app.disable('x-powered-by');
  // Cloud Run does not compress responses itself: without this the CSS and
  // JS bundles go out at full size and delay first paint on mobile.
  app.use(compression());
  const proxyHops = Number(process.env.INQUIRY_TRUST_PROXY_HOPS || 0);
  if (!Number.isSafeInteger(proxyHops) || proxyHops < 0) throw new Error('Invalid inquiry proxy hop count.');
  app.set('trust proxy', proxyHops);

  // Security headers on every production response. The CSP is report-only
  // while it is tuned; frame-ancestors is enforced. Extra framing origins can
  // be allowed with FRAME_ANCESTORS (space-separated), like Yillee.
  if (isProduction) {
    const frameAncestors = ["'self'", ...(process.env.FRAME_ANCESTORS || '').split(/\s+/).filter(Boolean)].join(' ');
    const reportOnlyCsp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https://*.google-analytics.com https://www.googletagmanager.com",
      "font-src 'self' data:",
      "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      'report-uri /api/csp-report',
    ].join('; ');
    app.use((_req: Request, res: Response, next: NextFunction) => {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
      res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()');
      res.setHeader('Content-Security-Policy', `frame-ancestors ${frameAncestors}`);
      res.setHeader('Content-Security-Policy-Report-Only', reportOnlyCsp);
      next();
    });
  }

  // Apply strict no-store and nosniff headers to all /api/* routes
  app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });

  // CSP violation reports: logged without personal data (directive and blocked origin only).
  app.post(
    '/api/csp-report',
    express.json({ limit: '8kb', type: ['application/csp-report', 'application/json', 'application/reports+json'] }),
    (req: Request, res: Response) => {
      const body = req.body as Record<string, unknown> | unknown[] | undefined;
      const report = (Array.isArray(body) ? (body[0] as Record<string, unknown>)?.body : (body as Record<string, unknown>)?.['csp-report'] ?? body) as Record<string, unknown> | undefined;
      const blocked = String(report?.['blocked-uri'] ?? report?.blockedURL ?? '');
      let blockedOrigin = blocked;
      try {
        blockedOrigin = /^https?:/.test(blocked) ? new URL(blocked).origin : blocked.slice(0, 20);
      } catch {
        blockedOrigin = 'unparsable';
      }
      console.warn(JSON.stringify({
        severity: 'WARNING',
        event: 'csp_violation',
        directive: String(report?.['effective-directive'] ?? report?.effectiveDirective ?? '').slice(0, 60),
        blocked: blockedOrigin,
      }));
      res.sendStatus(204);
    }
  );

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
      logOperation('ERROR', 'inquiry_drain_interrupted');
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
    const distPath = options?.distPath ?? path.join(__dirname, 'dist');
    // `index: false` so "/" also goes through the route-aware HTML below.
    app.use(
      express.static(distPath, {
        index: false,
        setHeaders(res, filePath) {
          // Vite puts content-hashed files in /assets, so a changed file always
          // gets a new URL and browsers can keep the old one for a year.
          if (path.relative(distPath, filePath).split(path.sep)[0] === 'assets') {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      }),
    );
    let indexTemplate: string | null = null;
    app.get('*', (req: Request, res: Response) => {
      try {
        indexTemplate ??= fs.readFileSync(path.join(distPath, 'index.html'), 'utf8');
        // Crawlers and link previews do not run JavaScript, so route metadata
        // (title, description, canonical, Open Graph, JSON-LD) is injected here.
        const html = renderHeadForRoute(indexTemplate, getRouteMeta(req.path));
        res.setHeader('Cache-Control', 'no-cache');
        // Unknown pages get a real 404 (the app shows its not-found page).
        res.status(getRouteStatus(req.path)).type('html').send(html);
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
