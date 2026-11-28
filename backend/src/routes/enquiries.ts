import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { Router, type Request, type Response } from 'express';
import type { AppConfig } from '../config/env.js';
import { logError } from '../middleware/logger.js';
import type { SupabaseClients } from '../services/supabase.js';
import type { EnquiryPayload } from '../types/api.js';

const ALLOWED_SERVICES = new Set<string>([
  'Business Consultancy',
  'Financial Consultancy',
  'Banking & Loan Assistance',
  'Accounting & Taxation',
  'Documentation Services',
  'Legal-Related Consultancy',
  'Other Enquiry',
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 160;
const MAX_PHONE_LENGTH = 30;
const MAX_MESSAGE_LENGTH = 1200;
const WEBHOOK_TIMEOUT_MS = 5_000;

export interface EnquiriesRouterDeps {
  config: AppConfig;
  supabaseClients: SupabaseClients;
  dataDir?: string;
  fetchImpl?: typeof fetch;
}

function readStringField(body: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const val = body[key];
    if (typeof val === 'string') return val.trim();
  }
  return '';
}

function validateEnquiry(body: Record<string, unknown>): {
  payload?: EnquiryPayload;
  error?: string;
} {
  const fullName = readStringField(body, 'fullName', 'full-name', 'name');
  const email = readStringField(body, 'email');
  const phone = readStringField(body, 'phone');
  const service = readStringField(body, 'service');
  const message = readStringField(body, 'message');

  if (!fullName || fullName.length > MAX_NAME_LENGTH) {
    return { error: 'Please enter your full name (up to 120 characters).' };
  }
  if (!email || email.length > MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (phone.length > MAX_PHONE_LENGTH || digits.length < 10) {
      return { error: 'Please enter a valid phone number.' };
    }
  }
  if (!ALLOWED_SERVICES.has(service)) {
    return { error: 'Please select a valid service area.' };
  }
  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    return { error: 'Please enter a message (up to 1200 characters).' };
  }

  return {
    payload: { fullName, email, phone, service, message },
  };
}

export function createEnquiriesRouter({
  config,
  supabaseClients,
  dataDir = path.resolve(process.cwd(), 'data'),
  fetchImpl = fetch,
}: EnquiriesRouterDeps): Router {
  const router = Router();

  router.post('/', async (req: Request, res: Response): Promise<void> => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;

    const honeypot = readStringField(body, 'botField', 'bot-field', 'website');
    if (honeypot) {
      res.status(200).json({
        ok: true,
        message: 'Thank you! Your enquiry has been received.',
      });
      return;
    }

    const { payload, error } = validateEnquiry(body);
    if (!payload || error) {
      res.status(400).json({ error: error ?? 'Invalid enquiry submission.' });
      return;
    }

    const record = {
      full_name: payload.fullName,
      email: payload.email,
      phone: payload.phone || null,
      service: payload.service,
      message: payload.message,
      submitted_at: new Date().toISOString(),
    };

    try {
      if (config.enquiryStorage === 'supabase') {
        const sb = supabaseClients.getServiceClient() ?? supabaseClients.getPublicClient();
        if (!sb) {
          res.status(503).json({ error: 'Enquiry database is not configured.' });
          return;
        }
        const { error: dbError } = await sb.from('mcs_enquiries').insert(record);
        if (dbError) {
          logError('enquiry_db_insert_failed', dbError.message);
          res.status(502).json({ error: 'Unable to store your enquiry right now.' });
          return;
        }
      } else {
        await mkdir(dataDir, { recursive: true });
        await appendFile(path.join(dataDir, 'enquiries.jsonl'), `${JSON.stringify(record)}\n`, 'utf8');
      }

      if (config.enquiryWebhookUrl) {
        const parsedWebhook = new URL(config.enquiryWebhookUrl);
        if (parsedWebhook.protocol !== 'https:') {
          throw new Error('Webhook URL must use https://');
        }
        await fetchImpl(parsedWebhook.toString(), {
          method: 'POST',
          signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record),
        }).catch((err) => {
          logError('enquiry_webhook_failed', err);
        });
      }

      res.status(201).json({
        ok: true,
        message:
          'Thank you! Your enquiry has been received. Our team will review it and get back to you as soon as possible.',
      });
    } catch (err) {
      logError('enquiry_submission_failed', err);
      res.status(500).json({
        error: 'We could not confirm the submission. Please try again or contact us directly.',
      });
    }
  });

  return router;
}
