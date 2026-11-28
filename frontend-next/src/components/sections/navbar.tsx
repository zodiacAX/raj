'use client';

import { motion, useScroll, useSpring } from 'framer-motion';
import { Globe, Menu, Moon, Search, Sun } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { CalculatorTab } from '@/components/sections/financial-calculators';
import { BrandLogo } from '@/components/ui/brand-logo';
import { Button } from '@/components/ui/button';
import { FloatingNavbar } from '@/components/ui/floating-navbar';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { COMPANY_INFO } from '@/data/mcs-content';
import { SITE_COPY, useSiteLanguage } from '@/lib/i18n';

export function Navbar({
  onSelectCalcTab,
  onOpenSearch,
}: {
  onSelectCalcTab?: (tab: CalculatorTab) => void;
  onOpenSearch?: () => void;
}) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  const [open, setOpen] = useState(false);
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

  const navigateSection = (id: string, calcTab?: CalculatorTab) => {
    if (calcTab) {
      onSelectCalcTab?.(calcTab);
    }
    setOpen(false);
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const desktopNavItems = [
    { label: copy.navServices, href: '#services' },
    { label: copy.navCalculators, href: '#tools' },
    { label: copy.navKnowledge, href: '#knowledge-centre' },
    { label: copy.navReviews, href: '#reviews' },
    { label: copy.navFaq, href: '#faqs' },
  ];

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-accent"
        style={{ scaleX }}
      />
      <FloatingNavbar>
        {/* Zone 1: Single-line Brand Emblem + Wordmark */}
        <Link
          href="#home"
          className="flex items-center gap-2.5 font-display text-base font-semibold tracking-tight text-foreground whitespace-nowrap shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-lg"
          aria-label={COMPANY_INFO.name}
        >
          <BrandLogo size="sm" />
          <span>{copy.brandHeader}</span>
        </Link>

        {/* Zone 2: 5 concise single-line text links */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          {desktopNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground hover:underline underline-offset-4 rounded-md px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: 1 primary action (+ mobile drawer trigger on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="#contact"
            className="hidden sm:inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {copy.bookConsultation}
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-lg lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-[320px] flex-col overflow-y-auto px-5 py-6 sm:w-[350px]"
            >
              <SheetHeader className="pb-2">
                <SheetTitle className="flex items-center gap-2.5 text-left font-display text-base font-semibold">
                  <BrandLogo size="sm" />
                  <span>{COMPANY_INFO.name}</span>
                </SheetTitle>
              </SheetHeader>

              <nav className="mt-2 flex flex-col text-sm" aria-label="Full website navigation">
                <button
                  type="button"
                  onClick={() => navigateSection('home')}
                  className="rounded-lg px-2 py-2.5 text-left font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  {copy.drawerHome}
                </button>

                <hr className="my-1.5 border-t-2 border-brand-gold/80" />

                <button
                  type="button"
                  onClick={() => navigateSection('services')}
                  className="rounded-lg px-2 py-2.5 text-left font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  {copy.drawerServices}
                </button>
                <button
                  type="button"
                  onClick={() => navigateSection('tools', 'emi')}
                  className="rounded-lg px-2 py-2.5 text-left font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  {copy.drawerEmi}
                </button>
                <button
                  type="button"
                  onClick={() => navigateSection('tools', 'resilience')}
                  className="rounded-lg px-2 py-2.5 text-left font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  {copy.drawerResilience}
                </button>
                <button
                  type="button"
                  onClick={() => navigateSection('tools', 'analytics')}
                  className="rounded-lg px-2 py-2.5 text-left font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  {copy.drawerAnalytics}
                </button>
                <button
                  type="button"
                  onClick={() => navigateSection('tools', 'health')}
                  className="rounded-lg px-2 py-2.5 text-left font-semibold text-brand-gold transition-colors hover:bg-surface-muted"
                >
                  {copy.drawerHealth}
                </button>

                <hr className="my-1.5 border-t-2 border-brand-gold/80" />

                <button
                  type="button"
                  onClick={() => navigateSection('knowledge-centre')}
                  className="rounded-lg px-2 py-2.5 text-left font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  {copy.drawerKnowledge}
                </button>
                <button
                  type="button"
                  onClick={() => navigateSection('enquiry')}
                  className="rounded-lg px-2 py-2.5 text-left font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  {copy.drawerEnquiry}
                </button>
                <button
                  type="button"
                  onClick={() => navigateSection('reviews')}
                  className="rounded-lg px-2 py-2.5 text-left font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  {copy.drawerReviews}
                </button>
                <button
                  type="button"
                  onClick={() => navigateSection('faqs')}
                  className="rounded-lg px-2 py-2.5 text-left font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  {copy.drawerFaq}
                </button>
                <button
                  type="button"
                  onClick={() => navigateSection('contact')}
                  className="rounded-lg px-2 py-2.5 text-left font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  {copy.drawerContact}
                </button>
                <button
                  type="button"
                  onClick={() => navigateSection('about')}
                  className="rounded-lg px-2 py-2.5 text-left font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  {copy.drawerAbout}
                </button>

                <div className="mt-4 flex flex-col gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setTimeout(() => onOpenSearch?.(), 80);
                    }}
                    className="flex h-11 w-full items-center gap-3 rounded-xl border border-border bg-background px-4 text-left text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
                  >
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <span>{copy.searchLabel}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleLang}
                    className="flex h-11 w-full items-center gap-3 rounded-xl border border-border bg-background px-4 text-left text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
                  >
                    <Globe className="h-4 w-4 text-muted-foreground" />
                    <span>{copy.switchLangLabel}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="flex h-10 w-full items-center gap-3 rounded-xl border border-border bg-surface-muted/60 px-4 text-left text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                    <span>{dark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
                  </button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </FloatingNavbar>
    </>
  );
}
