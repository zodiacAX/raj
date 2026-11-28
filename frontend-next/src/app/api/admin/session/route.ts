import { NextRequest, NextResponse } from 'next/server';
import {
  extractBearerToken,
  fetchSupabaseUser,
  getSupabaseAdminConfig,
  isAuthorizedAdmin,
} from '@/lib/admin-server';

export async function GET(req: NextRequest) {
  const sb = getSupabaseAdminConfig();
  if (!sb) {
    return NextResponse.json(
      { error: 'Supabase Auth is not configured on this server.' },
      { status: 503 }
    );
  }

  const token = extractBearerToken(req);
  if (!token) {
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const user = await fetchSupabaseUser(sb, token);
    if (!user || !isAuthorizedAdmin(user, sb.adminEmails)) {
      return NextResponse.json(
        { authenticated: false, user: null },
        { status: 200, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return NextResponse.json(
      {
        authenticated: true,
        user: {
          id: user.id,
          email: user.email ?? null,
        },
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } catch {
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
