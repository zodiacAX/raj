import cors from 'cors';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import type { AppConfig } from './config/env.js';
import { requestLogger } from './middleware/logger.js';
import { createRateLimiter } from './middleware/rateLimit.js';
import { securityHeaders } from './middleware/security.js';
import { createAdminRouter } from './routes/admin.js';
import { createAiRouter } from './routes/ai.js';
import { createAnalyticsRouter } from './routes/analytics.js';
import { createEnquiriesRouter } from './routes/enquiries.js';
import { createReviewsRouter } from './routes/reviews.js';
import { createSupabaseClients, type SupabaseClients } from './services/supabase.js';

export interface AppDependencies {
  config: AppConfig;
  supabaseClients?: SupabaseClients;
  fetchImpl?: typeof fetch;
  enquiryDataDir?: string;
  aiTimeoutMs?: number;
  aiRateLimitMax?: number;
}

export function createApp({
  config,
  supabaseClients = createSupabaseClients(config),
  fetchImpl = fetch,
  enquiryDataDir,
  aiTimeoutMs,
  aiRateLimitMax = 30,
}: AppDependencies): Express {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);
  app.use(securityHeaders);
  app.use(requestLogger);

  const allowedOrigins = new Set(config.corsOrigins);
  app.use(
    cors({
      origin(origin, callback) {
        // Allow non-browser/same-origin callers (no Origin header) or explicitly allowlisted origins.
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Origin not allowed by CORS'));
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '100kb' }));

  const aiLimiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: aiRateLimitMax,
    message: 'Too many AI requests. Please wait a minute and try again.',
  });

  const writeLimiter = createRateLimiter({
    windowMs: 10 * 60_000,
    maxRequests: 25,
    message: 'Too many submissions. Please wait a few minutes and try again.',
  });

  const authLimiter = createRateLimiter({
    windowMs: 15 * 60_000,
    maxRequests: 15,
    message: 'Too many login attempts. Please wait 15 minutes and try again.',
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      service: 'mcs-backend',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/ready', (_req: Request, res: Response) => {
    const supabaseReady = Boolean(supabaseClients.getPublicClient());
    const aiConfigured = Boolean(config.openAiApiKey);
    const statusCode = supabaseReady ? 200 : 503;

    res.status(statusCode).json({
      status: supabaseReady ? 'ready' : 'not_ready',
      dependencies: {
        supabase: supabaseReady ? 'configured' : 'missing',
        ai: aiConfigured ? 'configured' : 'missing',
      },
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/ai', aiLimiter, createAiRouter({ config, fetchImpl, timeoutMs: aiTimeoutMs }));
  app.use(
    '/api/reviews',
    (req, res, next) => {
      if (req.method === 'POST') return writeLimiter(req, res, next);
      return next();
    },
    createReviewsRouter(supabaseClients)
  );
  app.use('/api/analytics', createAnalyticsRouter(supabaseClients));
  app.use(
    '/api/enquiries',
    writeLimiter,
    createEnquiriesRouter({
      config,
      supabaseClients,
      dataDir: enquiryDataDir,
      fetchImpl,
    })
  );
  app.use('/api/admin/login', authLimiter);
  app.use('/api/admin', createAdminRouter({ config, supabaseClients }));

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err.message === 'Origin not allowed by CORS') {
      res.status(403).json({ error: 'Cross-origin request blocked.' });
      return;
    }
    res.status(400).json({ error: 'Malformed request.' });
  });

  return app;
}
