'use client';

import { ArrowLeft, BarChart3, Lock, LogOut, RefreshCw, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { BrandLogo } from '@/components/ui/brand-logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { COMPANY_INFO } from '@/data/mcs-content';
import {
  adminLogin,
  adminLogout,
  fetchAdminAnalytics,
  fetchAdminSession,
  type AdminUser,
} from '@/lib/api';

const TOKEN_STORAGE_KEY = 'mcs_admin_access_token';

export function AdminConsole() {
  const [token, setToken] = useState<string>('');
  const [user, setUser] = useState<AdminUser | null>(null);
  const [authConfigured, setAuthConfigured] = useState<boolean>(true);
  const [checkingSession, setCheckingSession] = useState<boolean>(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [totalEvents, setTotalEvents] = useState(0);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [analyticsError, setAnalyticsError] = useState('');

  const loadAnalytics = useCallback(async (accessToken: string) => {
    setLoadingAnalytics(true);
    setAnalyticsError('');
    try {
      const data = await fetchAdminAnalytics(accessToken);
      setTotalEvents(data.totalEvents);
      setCounts(data.counts);
    } catch (err) {
      setAnalyticsError(err instanceof Error ? err.message : 'Unable to load analytics.');
    } finally {
      setLoadingAnalytics(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      const savedToken =
        typeof window !== 'undefined' ? (window.sessionStorage.getItem(TOKEN_STORAGE_KEY) ?? '') : '';

      try {
        const session = await fetchAdminSession(savedToken || undefined);
        if (!active) return;

        if (session.unavailable) {
          setAuthConfigured(false);
          setCheckingSession(false);
          return;
        }

        if (session.authenticated && session.user && savedToken) {
          setToken(savedToken);
          setUser(session.user);
          await loadAnalytics(savedToken);
        } else if (savedToken) {
          window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        }
      } catch {
        // Session check failed cleanly
      } finally {
        if (active) setCheckingSession(false);
      }
    };

    init();
    return () => {
      active = false;
    };
  }, [loadAnalytics]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');
    setSubmitting(true);

    try {
      const res = await adminLogin(email.trim(), password);
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(TOKEN_STORAGE_KEY, res.accessToken);
      }
      setToken(res.accessToken);
      setUser(res.user);
      setPassword('');
      await loadAnalytics(res.accessToken);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await adminLogout(token || undefined);
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    setToken('');
    setUser(null);
    setCounts({});
    setTotalEvents(0);
    setAnalyticsError('');
  };

  const sortedEvents = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-surface py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-display text-lg font-semibold text-foreground"
          >
            <BrandLogo size="sm" />
            <span>{COMPANY_INFO.shortName} · Admin Console</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
            Internal Engagement Portal
          </p>
          <h1 className="mt-2 font-display text-3xl font-medium sm:text-4xl">
            MCS Admin &amp; Analytics Console
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Authorized staff console backed by Supabase Authentication and 30-day anonymized
            website interaction counts.
          </p>
        </div>

        {!authConfigured && (
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-sm">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
            <div>
              <p className="font-semibold text-foreground">Supabase Authentication Not Configured</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Set <code className="font-mono text-foreground">SUPABASE_URL</code>,{' '}
                <code className="font-mono text-foreground">SUPABASE_ANON_KEY</code>, and{' '}
                <code className="font-mono text-foreground">ADMIN_EMAILS</code> in your server
                environment to enable admin sign-in and live 30-day analytics queries.
              </p>
            </div>
          </div>
        )}

        {checkingSession ? (
          <div className="rounded-2xl border border-border bg-surface p-8 text-sm text-muted-foreground">
            Verifying session…
          </div>
        ) : user && token ? (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs text-muted-foreground">Signed in as</p>
                <p className="mt-0.5 font-mono text-sm font-medium text-foreground">
                  {user.email || user.id}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={loadingAnalytics}
                  onClick={() => loadAnalytics(token)}
                  className="gap-1.5 rounded-lg"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingAnalytics ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="gap-1.5 rounded-lg"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                <div className="flex items-center gap-2.5">
                  <BarChart3 className="h-4 w-4 text-accent" />
                  <h2 className="font-display text-lg font-medium text-foreground">
                    30-Day Engagement Breakdown
                  </h2>
                </div>
                <div className="font-mono text-xs text-muted-foreground tabular-nums">
                  Total Recorded Events: <strong className="text-foreground">{totalEvents}</strong>
                </div>
              </div>

              {analyticsError ? (
                <p className="mt-4 text-sm text-destructive">{analyticsError}</p>
              ) : sortedEvents.length === 0 ? (
                <p className="mt-6 text-sm text-muted-foreground">
                  No analytics events recorded in the past 30 days.
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs text-muted-foreground">
                        <th className="py-2.5 pr-4 font-medium">Event Name</th>
                        <th className="py-2.5 text-right font-medium">Count (30d)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/70">
                      {sortedEvents.map(([eventName, count]) => (
                        <tr key={eventName}>
                          <td className="py-2.5 pr-4 font-mono text-xs text-foreground">
                            {eventName}
                          </td>
                          <td className="py-2.5 text-right font-mono text-xs font-semibold text-foreground tabular-nums">
                            {count}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleLogin}
            className="max-w-md space-y-4 rounded-2xl border border-border bg-surface p-6 sm:p-8"
          >
            <div className="flex items-center gap-2 text-foreground">
              <Lock className="h-4 w-4 text-accent" />
              <h2 className="font-display text-lg font-medium">Authorized Sign In</h2>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-xs font-medium text-foreground">
                Admin Email
              </label>
              <Input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@mangalconsultancy.com"
                disabled={!authConfigured || submitting}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-xs font-medium text-foreground">
                Password
              </label>
              <Input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                disabled={!authConfigured || submitting}
              />
            </div>

            {errorMsg && <p className="text-xs text-destructive">{errorMsg}</p>}

            <Button
              type="submit"
              disabled={!authConfigured || submitting}
              className="w-full rounded-lg"
            >
              {submitting ? 'Signing in…' : 'Sign In'}
            </Button>
          </form>
        )}
      </main>
    </div>
  );
}
