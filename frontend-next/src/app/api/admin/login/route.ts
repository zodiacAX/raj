import { NextRequest, NextResponse } from 'next/server';
import {
  getSupabaseAdminConfig,
  isAuthorizedAdmin,
  type AdminCandidateUser,
} from '@/lib/admin-server';

interface SupabaseTokenResponse {
  access_token?: string;
  expires_at?: number;
  user?: AdminCandidateUser;
  error_description?: string;
  msg?: string;
}

export async function POST(req: NextRequest) {
  const sb = getSupabaseAdminConfig();
  if (!sb) {
    return NextResponse.json(
      { error: 'Supabase Auth is not configured on this server.' },
      { status: 503 }
    );
  }

  let body: Record<string, unknown> = {};
  try {
    const parsed = await req.json();
    body = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return NextResponse.json({ error: 'Malformed request.' }, { status: 400 });
  }

  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
  }

  try {
    const upstream = await fetch(`${sb.url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: sb.anonKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ email, password }),
      cache: 'no-store',
    });

    const data = (await upstream.json().catch(() => ({}))) as SupabaseTokenResponse;

    if (!upstream.ok || !data.access_token || !data.user) {
      return NextResponse.json(
        { error: data.error_description || data.msg || 'Invalid admin credentials.' },
        { status: 401 }
      );
    }

    if (!isAuthorizedAdmin(data.user, sb.adminEmails)) {
      return NextResponse.json(
        { error: 'Account is not authorized for admin access.' },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        accessToken: data.access_token,
        expiresAt: data.expires_at ?? null,
        user: {
          id: data.user.id,
          email: data.user.email ?? null,
        },
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } catch {
    return NextResponse.json({ error: 'Unable to sign in right now.' }, { status: 500 });
  }
}
