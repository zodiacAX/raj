'use client';

import { Globe, Moon, Search, Sun } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BrandLogo } from '@/components/ui/brand-logo';
import { COMPANY_INFO } from '@/data/mcs-content';
import { SITE_COPY, useSiteLanguage } from '@/lib/i18n';

export function Footer({ onOpenSearch }: { onOpenSearch?: () => void }) {
  const year = new Date().getFullYear();
  const [dark, setDark] = useState(true);
  const { lang, toggleLang } = useSiteLanguage();
  const copy = SITE_COPY[lang];

  useEffect(() => {
    const sync = () => {
      setDark(document.documentElement.classList.contains('dark'));
    };
    sync();
    window.addEventListener('mcs-theme-change', sync);
    return () => window.removeEventListener('mcs-theme-change', sync);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    window.localStorage.setItem('mcs-site-theme', next ? 'dark' : 'light');
    window.dispatchEvent(new Event('mcs-theme-change'));
  };

  return (
    <footer className="border-t border-border bg-surface py-14 text-sm text-muted-foreground">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3">
              <BrandLogo size="md" />
              <p className="font-display text-base font-semibold leading-snug text-foreground">
                {COMPANY_INFO.name}
              </p>
            </div>
            <p className="mt-3 text-xs leading-relaxed">
              {COMPANY_INFO.tagline} · Consultancy, Compliance, Accounting, Audit &amp; Financial
              Services.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
              >
                {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                <span>{dark ? 'Light Mode' : 'Dark Mode'}</span>
              </button>

              <button
                type="button"
                onClick={toggleLang}
                aria-label="Toggle language"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>{copy.switchLangLabel}</span>
              </button>

              {onOpenSearch && (
                <button
                  type="button"
                  onClick={onOpenSearch}
                  aria-label="Open website search"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span>{copy.searchLabel}</span>
                </button>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-foreground">Explore</h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/#services" className="hover:text-foreground">
                  Our Services
                </Link>
              </li>
              <li>
                <Link href="/#tools" className="hover:text-foreground">
                  Calculators &amp; Resilience Lab
                </Link>
              </li>
              <li>
                <Link href="/#knowledge-centre" className="hover:text-foreground">
                  Knowledge Centre
                </Link>
              </li>
              <li>
                <Link href="/#about" className="hover:text-foreground">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-foreground">Connect</h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <a href={COMPANY_INFO.phoneHref} className="hover:text-foreground">
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-foreground">
                  {COMPANY_INFO.email}
                </a>
              </li>
              <li>
                <a
                  href={COMPANY_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground"
                >
                  WhatsApp Support ↗
                </a>
              </li>
              <li>
                <Link href="/#enquiry" className="hover:text-foreground">
                  Book Consultation
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-foreground">Legal &amp; Portal</h3>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/privacy-policy" className="hover:text-foreground">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-foreground">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-foreground">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-xs">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <span>
              © {year} {COMPANY_INFO.name} All rights reserved.
            </span>
            <span>Bhayandar East, Mumbai, Maharashtra – 401105</span>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Service descriptions are indicative. Services requiring registration, licence, or
            professional authorisation are provided only through appropriately qualified or
            authorised professionals, wherever applicable.
          </p>
        </div>
      </div>
    </footer>
  );
}
