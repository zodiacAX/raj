import { Router, type Request, type Response } from 'express';
import { logError } from '../middleware/logger.js';
import type { SupabaseClients } from '../services/supabase.js';
import type { AnalyticsPayload } from '../types/api.js';

const MAX_EVENT_NAME_LENGTH = 120;
const MAX_PATH_LENGTH = 200;
const MAX_REFERRER_LENGTH = 200;

export function createAnalyticsRouter(supabaseClients: SupabaseClients): Router {
  const router = Router();

  router.post('/', async (req: Request, res: Response): Promise<void> => {
    const rawEvent = typeof req.body?.event_name === 'string' ? req.body.event_name.trim() : '';
    if (!rawEvent || rawEvent.length > MAX_EVENT_NAME_LENGTH) {
      res.status(400).json({ error: 'Invalid event_name.' });
      return;
    }

    const sb = supabaseClients.getPublicClient();
    if (!sb) {
      res.status(202).json({ ok: true, skipped: true });
      return;
    }

    const rawPath = typeof req.body?.page_path === 'string' ? req.body.page_path.trim() : '/';
    const language = req.body?.language === 'hi' ? 'hi' : 'en';
    const rawReferrer =
      typeof req.body?.referrer === 'string' && req.body.referrer.trim()
        ? req.body.referrer.trim().slice(0, MAX_REFERRER_LENGTH)
        : null;

    const payload: AnalyticsPayload = {
      event_name: rawEvent,
      page_path: (rawPath || '/').slice(0, MAX_PATH_LENGTH),
      language,
      referrer: rawReferrer,
    };

    try {
      const { error } = await sb.from('mcs_site_analytics').insert(payload);
      if (error) {
        logError('analytics_insert_failed', error.message);
      }
    } catch (err) {
      // Analytics is non-blocking; site functionality must continue.
      logError('analytics_insert_exception', err);
    }

    res.status(202).json({ ok: true });
  });

  return router;
}
