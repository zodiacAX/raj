import { Router, type Request, type Response } from 'express';
import type { AppConfig } from '../config/env.js';
import { logError } from '../middleware/logger.js';
import { extractBearerToken } from '../middleware/security.js';
import type { SupabaseClients } from '../services/supabase.js';

const THIRTY_DAYS_MS = 30 * 86400000;
const MAX_ANALYTICS_ROWS = 5000;

export interface AdminRouterDeps {
  config: AppConfig;
  supabaseClients: SupabaseClients;
}

interface AdminCandidateUser {
  id: string;
  email?: string | null;
  app_metadata?: Record<string, unknown>;
}

function isAuthorizedAdmin(user: AdminCandidateUser, adminEmails: Set<string>): boolean {
  if (user.app_metadata?.role === 'admin') {
    return true;
  }
  const email = (user.email ?? '').trim().toLowerCase();
  return email !== '' && adminEmails.has(email);
}

export function createAdminRouter({ config, supabaseClients }: AdminRouterDeps): Router {
  const router = Router();
  const adminEmails = new Set(config.adminEmails.map((email) => email.toLowerCase()));

  router.post('/login', async (req: Request, res: Response): Promise<void> => {
    const sb = supabaseClients.getPublicClient();
    if (!sb) {
      res.status(503).json({ error: 'Supabase client unavailable.' });
      return;
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    try {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error || !data.session || !data.user) {
        res.status(401).json({ error: error?.message || 'Invalid admin credentials.' });
        return;
      }

      if (!isAuthorizedAdmin(data.user, adminEmails)) {
        res.status(403).json({ error: 'Account is not authorized for admin access.' });
        return;
      }

      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({
        accessToken: data.session.access_token,
        expiresAt: data.session.expires_at ?? null,
        user: {
          id: data.user.id,
          email: data.user.email ?? null,
        },
      });
    } catch (err) {
      logError('admin_login_failed', err);
      res.status(500).json({ error: 'Unable to sign in right now.' });
    }
  });

  router.get('/session', async (req: Request, res: Response): Promise<void> => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(200).json({ authenticated: false, user: null });
      return;
    }

    const sb = supabaseClients.getPublicClient();
    if (!sb) {
      res.status(503).json({ error: 'Supabase client unavailable.' });
      return;
    }

    try {
      const { data, error } = await sb.auth.getUser(token);
      if (error || !data.user || !isAuthorizedAdmin(data.user, adminEmails)) {
        res.status(200).json({ authenticated: false, user: null });
        return;
      }

      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({
        authenticated: true,
        user: {
          id: data.user.id,
          email: data.user.email ?? null,
        },
      });
    } catch (err) {
      logError('admin_session_failed', err);
      res.status(200).json({ authenticated: false, user: null });
    }
  });

  router.post('/logout', async (req: Request, res: Response): Promise<void> => {
    const token = extractBearerToken(req);
    if (token) {
      const authed = supabaseClients.getAuthenticatedClient(token);
      if (authed) {
        try {
          await authed.auth.signOut();
        } catch (err) {
          logError('admin_logout_failed', err);
        }
      }
    }

    res.status(200).json({ ok: true });
  });

  router.get('/analytics', async (req: Request, res: Response): Promise<void> => {
    const token = extractBearerToken(req);
    if (!token) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const publicClient = supabaseClients.getPublicClient();
    const authedClient = supabaseClients.getAuthenticatedClient(token);
    if (!publicClient || !authedClient) {
      res.status(503).json({ error: 'Supabase client unavailable.' });
      return;
    }

    try {
      const { data: userData, error: userError } = await publicClient.auth.getUser(token);
      if (userError || !userData.user) {
        res.status(401).json({ error: 'Invalid or expired admin session.' });
        return;
      }

      if (!isAuthorizedAdmin(userData.user, adminEmails)) {
        res.status(403).json({ error: 'Account is not authorized for admin analytics.' });
        return;
      }

      const sinceIso = new Date(Date.now() - THIRTY_DAYS_MS).toISOString();
      const { data, error } = await authedClient
        .from('mcs_site_analytics')
        .select('event_name,created_at')
        .gte('created_at', sinceIso)
        .limit(MAX_ANALYTICS_ROWS);

      if (error) {
        res.status(403).json({ error: error.message || 'Analytics unavailable.' });
        return;
      }

      const rows = (data ?? []) as Array<{ event_name: string; created_at: string }>;
      const counts: Record<string, number> = {};
      for (const row of rows) {
        counts[row.event_name] = (counts[row.event_name] ?? 0) + 1;
      }

      res.setHeader('Cache-Control', 'no-store');
      res.status(200).json({
        totalEvents: rows.length,
        counts,
      });
    } catch (err) {
      logError('admin_analytics_failed', err);
      res.status(500).json({ error: 'Unable to load analytics.' });
    }
  });

  return router;
}
