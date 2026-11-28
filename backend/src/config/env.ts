import dotenv from 'dotenv';

dotenv.config();

export interface AppConfig {
  readonly port: number;
  readonly nodeEnv: string;
  readonly trustProxy: boolean | number;
  readonly corsOrigins: string[];
  readonly adminEmails: string[];
  readonly openAiApiKey: string;
  readonly openAiModel: string;
  readonly supabaseUrl: string;
  readonly supabaseAnonKey: string;
  readonly supabaseServiceRoleKey: string;
  readonly enquiryStorage: 'file' | 'supabase';
  readonly enquiryWebhookUrl: string;
}

function parseList(raw: string | undefined, lowercase = false): string[] {
  if (!raw || !raw.trim()) return [];
  return raw
    .split(',')
    .map((item) => (lowercase ? item.trim().toLowerCase() : item.trim()))
    .filter(Boolean);
}

function parseTrustProxy(raw: string | undefined, isProd: boolean): boolean | number {
  if (!raw || !raw.trim()) {
    return isProd ? 1 : false;
  }
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'true') return true;
  if (normalized === 'false') return false;
  const hops = Number(normalized);
  if (Number.isInteger(hops) && hops >= 0) return hops;
  throw new Error('TRUST_PROXY must be "true", "false", or a non-negative integer.');
}

function validateWebhookUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('ENQUIRY_WEBHOOK_URL must be a valid URL.');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('ENQUIRY_WEBHOOK_URL must use https://.');
  }
  return parsed.toString();
}

export function loadConfig(): AppConfig {
  const nodeEnv = process.env.NODE_ENV ?? 'development';
  const isProd = nodeEnv === 'production';

  const rawPort = Number(process.env.PORT ?? 4000);
  const port = Number.isFinite(rawPort) && rawPort > 0 ? rawPort : 4000;

  const parsedCors = parseList(process.env.CORS_ORIGIN);
  const corsOrigins = parsedCors.length
    ? parsedCors
    : ['http://localhost:3000', 'http://127.0.0.1:3000'];

  const supabaseUrl = (process.env.SUPABASE_URL ?? '').trim();
  const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY ?? '').trim();
  const enquiryWebhookUrl = validateWebhookUrl(process.env.ENQUIRY_WEBHOOK_URL ?? '');

  if (isProd) {
    if (!supabaseUrl.startsWith('https://') || !supabaseAnonKey) {
      throw new Error('Production requires SUPABASE_URL (https://) and SUPABASE_ANON_KEY.');
    }
    if (!process.env.CORS_ORIGIN?.trim() || corsOrigins.includes('*')) {
      throw new Error('Production requires explicit non-wildcard CORS_ORIGIN.');
    }
  }

  return {
    port,
    nodeEnv,
    trustProxy: parseTrustProxy(process.env.TRUST_PROXY, isProd),
    corsOrigins,
    adminEmails: parseList(process.env.ADMIN_EMAILS, true),
    openAiApiKey: (process.env.OPENAI_API_KEY ?? '').trim(),
    openAiModel: (process.env.OPENAI_MODEL ?? 'gpt-4.1-mini').trim() || 'gpt-4.1-mini',
    supabaseUrl,
    supabaseAnonKey,
    supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim(),
    enquiryStorage: process.env.ENQUIRY_STORAGE === 'supabase' ? 'supabase' : 'file',
    enquiryWebhookUrl,
  };
}
