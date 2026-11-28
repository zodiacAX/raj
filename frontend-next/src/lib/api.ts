export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, '');
  }
  return '';
}

export function apiUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${getApiBaseUrl()}${clean}`;
}

export interface ReviewItem {
  id?: string | number;
  name: string;
  rating: number;
  review: string;
  created_at?: string;
}

export interface ReviewsResponse {
  reviews: ReviewItem[];
  count: number;
  average: number;
}

export async function fetchReviews(): Promise<ReviewsResponse> {
  const res = await fetch(apiUrl('/api/reviews'), {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  });
  const data = (await res.json().catch(() => ({}))) as Partial<ReviewsResponse> & {
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || 'Unable to load reviews right now.');
  }
  return {
    reviews: Array.isArray(data.reviews) ? data.reviews : [],
    count: Number(data.count ?? 0),
    average: Number(data.average ?? 0),
  };
}

export async function submitReview(payload: {
  name: string;
  rating: number;
  review: string;
  website?: string;
}): Promise<{ ok: boolean; message: string }> {
  const res = await fetch(apiUrl('/api/reviews'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    message?: string;
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || 'Could not submit review.');
  }
  return { ok: true, message: data.message || 'Thank you! Your review has been published.' };
}

export async function submitEnquiry(payload: {
  fullName: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  botField?: string;
}): Promise<{ ok: boolean; message: string }> {
  const res = await fetch(apiUrl('/api/enquiries'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    message?: string;
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || 'Enquiry submission failed.');
  }
  return {
    ok: true,
    message:
      data.message ||
      'Thank you! Your enquiry has been received. Our team will get back to you shortly.',
  };
}

export async function askFinancialAi(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<string> {
  const res = await fetch(apiUrl('/api/ai'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: messages.slice(-12) }),
  });
  const data = (await res.json().catch(() => ({}))) as { answer?: string; error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Assistant is temporarily unavailable.');
  }
  return String(data.answer || 'I could not prepare an answer. Please try again.');
}

export function trackAnalyticsEvent(eventName: string): void {
  if (typeof window === 'undefined') return;
  const referrer = document.referrer
    ? (() => {
        try {
          return new URL(document.referrer).hostname;
        } catch {
          return null;
        }
      })()
    : null;

  fetch(apiUrl('/api/analytics'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({
      event_name: eventName,
      page_path: window.location.pathname,
      language: 'en',
      referrer,
    }),
  }).catch(() => undefined);
}

export interface AdminUser {
  id: string;
  email: string | null;
}

export interface AdminLoginResponse {
  accessToken: string;
  expiresAt: number | null;
  user: AdminUser;
}

export interface AdminSessionResponse {
  authenticated: boolean;
  user: AdminUser | null;
  unavailable?: boolean;
}

export interface AdminAnalyticsResponse {
  totalEvents: number;
  counts: Record<string, number>;
}

export async function adminLogin(email: string, password: string): Promise<AdminLoginResponse> {
  const res = await fetch(apiUrl('/api/admin/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = (await res.json().catch(() => ({}))) as Partial<AdminLoginResponse> & {
    error?: string;
  };
  if (!res.ok || !data.accessToken || !data.user) {
    throw new Error(data.error || 'Unable to sign in right now.');
  }
  return {
    accessToken: data.accessToken,
    expiresAt: data.expiresAt ?? null,
    user: data.user,
  };
}

export async function fetchAdminSession(token?: string): Promise<AdminSessionResponse> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(apiUrl('/api/admin/session'), {
    headers,
    cache: 'no-store',
  });
  if (res.status === 503) {
    return { authenticated: false, user: null, unavailable: true };
  }
  const data = (await res.json().catch(() => ({}))) as Partial<AdminSessionResponse>;
  return {
    authenticated: Boolean(data.authenticated),
    user: data.user ?? null,
  };
}

export async function adminLogout(token?: string): Promise<void> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  await fetch(apiUrl('/api/admin/logout'), {
    method: 'POST',
    headers,
  }).catch(() => undefined);
}

export async function fetchAdminAnalytics(token: string): Promise<AdminAnalyticsResponse> {
  const res = await fetch(apiUrl('/api/admin/analytics'), {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });
  const data = (await res.json().catch(() => ({}))) as Partial<AdminAnalyticsResponse> & {
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || 'Unable to load analytics.');
  }
  return {
    totalEvents: Number(data.totalEvents ?? 0),
    counts: data.counts ?? {},
  };
}

