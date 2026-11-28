import { Router, type Request, type Response } from 'express';
import { logError } from '../middleware/logger.js';
import type { SupabaseClients } from '../services/supabase.js';
import type { ReviewRecord } from '../types/api.js';

const PAGE_SIZE = 1000;
const MAX_REVIEWS_FETCH = 5000;
const MAX_NAME_LENGTH = 80;
const MAX_REVIEW_LENGTH = 1000;
const CACHE_TTL_MS = 30_000;

interface ReviewsSnapshot {
  reviews: ReviewRecord[];
  count: number;
  average: number;
  cachedAt: number;
}

export function createReviewsRouter(supabaseClients: SupabaseClients): Router {
  const router = Router();
  let cachedSnapshot: ReviewsSnapshot | null = null;

  router.get('/', async (req: Request, res: Response): Promise<void> => {
    const sb = supabaseClients.getPublicClient();
    if (!sb) {
      res.status(503).json({
        error: 'Reviews service is not configured yet.',
      });
      return;
    }

    try {
      const now = Date.now();
      if (!cachedSnapshot || now - cachedSnapshot.cachedAt >= CACHE_TTL_MS) {
        const rows: ReviewRecord[] = [];
        let from = 0;

        while (rows.length < MAX_REVIEWS_FETCH) {
          const { data, error } = await sb
            .from('mcs_reviews')
            .select('id,name,rating,review,created_at')
            .order('created_at', { ascending: false })
            .range(from, from + PAGE_SIZE - 1);

          if (error) {
            logError('reviews_load_failed', error.message);
            res.status(502).json({
              error: 'Reviews could not be loaded right now.',
            });
            return;
          }

          const batch = (data ?? []) as ReviewRecord[];
          rows.push(...batch);
          if (batch.length < PAGE_SIZE) break;
          from += PAGE_SIZE;
        }

        const boundedRows = rows.slice(0, MAX_REVIEWS_FETCH);
        const count = boundedRows.length;
        const average =
          count > 0
            ? Number(
                (boundedRows.reduce((sum, row) => sum + Number(row.rating || 0), 0) / count).toFixed(2)
              )
            : 0;

        cachedSnapshot = {
          reviews: boundedRows,
          count,
          average,
          cachedAt: now,
        };
      }

      const rawLimit = Number(req.query.limit);
      const rawOffset = Number(req.query.offset);
      const hasLimit = Number.isInteger(rawLimit) && rawLimit > 0;
      const offset = Number.isInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
      const slicedReviews = hasLimit
        ? cachedSnapshot.reviews.slice(offset, offset + Math.min(rawLimit, 200))
        : cachedSnapshot.reviews;

      res.setHeader('Cache-Control', 'public, max-age=15');
      res.status(200).json({
        reviews: slicedReviews,
        count: cachedSnapshot.count,
        average: cachedSnapshot.average,
      });
    } catch (err) {
      logError('reviews_load_exception', err);
      res.status(500).json({ error: 'Unable to load reviews right now.' });
    }
  });

  router.post('/', async (req: Request, res: Response): Promise<void> => {
    const honeypot = typeof req.body?.website === 'string' ? req.body.website.trim() : '';
    if (honeypot) {
      res.status(200).json({ ok: true, message: 'Thank you! Your review has been published.' });
      return;
    }

    const sb = supabaseClients.getPublicClient();
    if (!sb) {
      res.status(503).json({
        error: 'Review service is not connected. Please try again later.',
      });
      return;
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const review = typeof req.body?.review === 'string' ? req.body.review.trim() : '';
    const rating = Number(req.body?.rating);

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Please select a star rating between 1 and 5.' });
      return;
    }

    if (!name || name.length > MAX_NAME_LENGTH) {
      res.status(400).json({ error: 'Please enter a valid name (up to 80 characters).' });
      return;
    }

    if (!review || review.length > MAX_REVIEW_LENGTH) {
      res.status(400).json({ error: 'Please enter a valid review (up to 1000 characters).' });
      return;
    }

    try {
      const { error } = await sb.from('mcs_reviews').insert({ name, rating, review });
      if (error) {
        logError('reviews_insert_failed', error.message);
        res.status(502).json({
          error: error.message || 'Please check Supabase permissions and try again.',
        });
        return;
      }

      cachedSnapshot = null;
      res.status(201).json({
        ok: true,
        message: 'Thank you! Your review has been published.',
      });
    } catch (err) {
      logError('reviews_insert_exception', err);
      res.status(500).json({ error: 'Network error while saving review. Please try again.' });
    }
  });

  return router;
}
