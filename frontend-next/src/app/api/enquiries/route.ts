import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';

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

interface EnquiryRecord {
  full_name: string;
  email: string;
  phone: string | null;
  service: string;
  message: string;
  submitted_at: string;
}

const globalStore = globalThis as typeof globalThis & {
  __mcsEnquiriesFallback?: EnquiryRecord[];
};

function readStringField(body: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const val = body[key];
    if (typeof val === 'string') return val.trim();
  }
  return '';
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown> = {};
  try {
    const parsed = await req.json();
    body = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }

  const honeypot = readStringField(body, 'botField', 'bot-field', 'website');
  if (honeypot) {
    return NextResponse.json(
      { ok: true, message: 'Thank you! Your enquiry has been received.' },
      { status: 200 }
    );
  }

  const fullName = readStringField(body, 'fullName', 'full-name', 'name');
  const email = readStringField(body, 'email');
  const phone = readStringField(body, 'phone');
  const service = readStringField(body, 'service');
  const message = readStringField(body, 'message');

  if (!fullName || fullName.length > MAX_NAME_LENGTH) {
    return NextResponse.json(
      { error: 'Please enter your full name (up to 120 characters).' },
      { status: 400 }
    );
  }
  if (!email || email.length > MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (phone.length > MAX_PHONE_LENGTH || digits.length < 10) {
      return NextResponse.json({ error: 'Please enter a valid phone number.' }, { status: 400 });
    }
  }
  if (!ALLOWED_SERVICES.has(service)) {
    return NextResponse.json({ error: 'Please select a valid service area.' }, { status: 400 });
  }
  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { error: 'Please enter a message (up to 1200 characters).' },
      { status: 400 }
    );
  }

  const record: EnquiryRecord = {
    full_name: fullName,
    email,
    phone: phone || null,
    service,
    message,
    submitted_at: new Date().toISOString(),
  };

  try {
    const storageMode = process.env.ENQUIRY_STORAGE === 'supabase' ? 'supabase' : 'file';
    const supabaseUrl = (process.env.SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
    const supabaseKey = (
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      ''
    ).trim();

    if (storageMode === 'supabase') {
      if (!supabaseUrl.startsWith('https://') || !supabaseKey) {
        return NextResponse.json(
          { error: 'Enquiry database is not configured.' },
          { status: 503 }
        );
      }
      const upstream = await fetch(`${supabaseUrl}/rest/v1/mcs_enquiries`, {
        method: 'POST',
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify(record),
      });
      if (!upstream.ok) {
        return NextResponse.json(
          { error: 'Unable to store your enquiry right now.' },
          { status: 502 }
        );
      }
    } else {
      if (!globalStore.__mcsEnquiriesFallback) {
        globalStore.__mcsEnquiriesFallback = [];
      }
      globalStore.__mcsEnquiriesFallback.push(record);
      try {
        const dataDir = path.resolve('/tmp', 'mcs-data');
        await mkdir(dataDir, { recursive: true });
        await appendFile(
          path.join(dataDir, 'enquiries.jsonl'),
          `${JSON.stringify(record)}\n`,
          'utf8'
        );
      } catch {
        // Ephemeral file write fallback already persisted in memory
      }
    }

    const webhookUrl = (process.env.ENQUIRY_WEBHOOK_URL ?? '').trim();
    if (webhookUrl) {
      try {
        const parsedWebhook = new URL(webhookUrl);
        if (parsedWebhook.protocol === 'https:') {
          await fetch(parsedWebhook.toString(), {
            method: 'POST',
            signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(record),
          }).catch(() => undefined);
        }
      } catch {
        // Ignore invalid webhook URL
      }
    }

    return NextResponse.json(
      {
        ok: true,
        message:
          'Thank you! Your enquiry has been received. Our team will review it and get back to you as soon as possible.',
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: 'We could not confirm the submission. Please try again or contact us directly.' },
      { status: 500 }
    );
  }
}
