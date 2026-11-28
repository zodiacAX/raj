import { NextRequest, NextResponse } from 'next/server';

const MAX_EVENT_NAME_LENGTH = 120;
const MAX_PATH_LENGTH = 200;
const MAX_REFERRER_LENGTH = 200;

export async function POST(req: NextRequest) {
  let body: Record<string, unknown> = {};
  try {
    const parsed = await req.json();
    body = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }

  const rawEvent = typeof body.event_name === 'string' ? body.event_name.trim() : '';
  if (!rawEvent || rawEvent.length > MAX_EVENT_NAME_LENGTH) {
    return NextResponse.json({ error: 'Invalid event_name.' }, { status: 400 });
  }

  const supabaseUrl = (process.env.SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
  const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY ?? '').trim();
  if (!supabaseUrl.startsWith('https://') || !supabaseAnonKey) {
    return NextResponse.json({ ok: true, skipped: true }, { status: 202 });
  }

  const rawPath = typeof body.page_path === 'string' ? body.page_path.trim() : '/';
  const language = body.language === 'hi' ? 'hi' : 'en';
  const rawReferrer =
    typeof body.referrer === 'string' && body.referrer.trim()
      ? body.referrer.trim().slice(0, MAX_REFERRER_LENGTH)
      : null;

  try {
    await fetch(`${supabaseUrl}/rest/v1/mcs_site_analytics`, {
      method: 'POST',
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        event_name: rawEvent,
        page_path: (rawPath || '/').slice(0, MAX_PATH_LENGTH),
        language,
        referrer: rawReferrer,
      }),
    });
  } catch {
    // Analytics is non-blocking
  }

  return NextResponse.json({ ok: true }, { status: 202 });
}
