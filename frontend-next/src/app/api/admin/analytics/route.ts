import { NextRequest, NextResponse } from 'next/server';
import {
  extractBearerToken,
  fetchSupabaseUser,
  getSupabaseAdminConfig,
  isAuthorizedAdmin,
} from '@/lib/admin-server';

const THIRTY_DAYS_MS = 30 * 86_400_000;
const MAX_ANALYTICS_ROWS = 5000;

export async function GET(req: NextRequest) {
  const token = extractBearerToken(req);
  if (!token) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const sb = getSupabaseAdminConfig();
  if (!sb) {
    return NextResponse.json(
      { error: 'Supabase Auth is not configured on this server.' },
      { status: 503 }
    );
  }

  try {
    const user = await fetchSupabaseUser(sb, token);
    if (!user) {
      return NextResponse.json({ error: 'Invalid or expired admin session.' }, { status: 401 });
    }

    if (!isAuthorizedAdmin(user, sb.adminEmails)) {
      return NextResponse.json(
        { error: 'Account is not authorized for admin analytics.' },
        { status: 403 }
      );
    }

    const sinceIso = new Date(Date.now() - THIRTY_DAYS_MS).toISOString();
    const queryUrl = `${sb.url}/rest/v1/mcs_site_analytics?select=event_name,created_at&created_at=gte.${encodeURIComponent(sinceIso)}&limit=${MAX_ANALYTICS_ROWS}`;

    const upstream = await fetch(queryUrl, {
      method: 'GET',
      headers: {
        apikey: sb.anonKey,
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    if (!upstream.ok) {
      const errBody = (await upstream.json().catch(() => ({}))) as { message?: string };
      return NextResponse.json(
        { error: errBody.message || 'Analytics unavailable.' },
        { status: upstream.status === 401 || upstream.status === 403 ? upstream.status : 502 }
      );
    }

    const rows = (await upstream.json().catch(() => [])) as Array<{
      event_name: string;
      created_at: string;
    }>;

    const counts: Record<string, number> = {};
    for (const row of rows) {
      if (row.event_name) {
        counts[row.event_name] = (counts[row.event_name] ?? 0) + 1;
      }
    }

    return NextResponse.json(
      {
        totalEvents: rows.length,
        counts,
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } catch {
    return NextResponse.json({ error: 'Unable to load analytics.' }, { status: 500 });
  }
}
