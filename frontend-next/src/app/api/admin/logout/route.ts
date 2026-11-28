import { NextRequest, NextResponse } from 'next/server';
import { extractBearerToken, getSupabaseAdminConfig } from '@/lib/admin-server';

export async function POST(req: NextRequest) {
  const sb = getSupabaseAdminConfig();
  const token = extractBearerToken(req);

  if (sb && token) {
    try {
      await fetch(`${sb.url}/auth/v1/logout`, {
        method: 'POST',
        headers: {
          apikey: sb.anonKey,
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });
    } catch {
      // Sign-out cleanup is best-effort
    }
  }

  return NextResponse.json(
    { ok: true },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
