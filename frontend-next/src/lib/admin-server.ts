import type { NextRequest } from 'next/server';

export interface SupabaseAdminConfig {
  url: string;
  anonKey: string;
  adminEmails: Set<string>;
}

export interface AdminCandidateUser {
  id: string;
  email?: string | null;
  app_metadata?: Record<string, unknown>;
}

export function getSupabaseAdminConfig(): SupabaseAdminConfig | null {
  const url = (process.env.SUPABASE_URL ?? '').trim().replace(/\/+$/, '');
  const anonKey = (process.env.SUPABASE_ANON_KEY ?? '').trim();
  if (!url.startsWith('https://') || !anonKey) {
    return null;
  }

  const rawEmails = (process.env.ADMIN_EMAILS ?? '').trim();
  const adminEmails = new Set(
    rawEmails
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean)
  );

  return { url, anonKey, adminEmails };
}

export function extractBearerToken(req: NextRequest): string | null {
  const header = req.headers.get('authorization') ?? '';
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match?.[1]?.trim() || null;
}

export function isAuthorizedAdmin(
  user: AdminCandidateUser,
  adminEmails: Set<string>
): boolean {
  if (user.app_metadata?.role === 'admin') {
    return true;
  }
  const email = (user.email ?? '').trim().toLowerCase();
  return email !== '' && adminEmails.has(email);
}

export async function fetchSupabaseUser(
  config: SupabaseAdminConfig,
  token: string
): Promise<AdminCandidateUser | null> {
  const res = await fetch(`${config.url}/auth/v1/user`, {
    method: 'GET',
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    return null;
  }

  const data = (await res.json().catch(() => null)) as AdminCandidateUser | null;
  if (!data || typeof data.id !== 'string') {
    return null;
  }
  return data;
}
