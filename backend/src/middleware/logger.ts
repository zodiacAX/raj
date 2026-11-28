import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

/**
 * Logs structured JSON errors without exposing secrets or raw PII.
 */
export function logError(
  event: string,
  error: unknown,
  extra: Record<string, string | number | boolean | null> = {}
): void {
  const message = error instanceof Error ? error.message : String(error ?? 'Unknown error');
  console.error(
    JSON.stringify({
      level: 'error',
      timestamp: new Date().toISOString(),
      event,
      message,
      ...extra,
    })
  );
}

/**
 * Emits structured JSON access logs per request and attaches an X-Request-Id header.
 */
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const requestId = req.header('x-request-id')?.slice(0, 64) || randomUUID();
  const startedAt = process.hrtime.bigint();
  res.setHeader('X-Request-Id', requestId);

  res.on('finish', () => {
    const durationMs = Number((process.hrtime.bigint() - startedAt) / 1_000_000n);
    console.log(
      JSON.stringify({
        level: res.statusCode >= 500 ? 'error' : 'info',
        timestamp: new Date().toISOString(),
        event: 'http_request',
        requestId,
        method: req.method,
        path: req.originalUrl.split('?')[0],
        status: res.statusCode,
        durationMs,
      })
    );
  });

  next();
}
