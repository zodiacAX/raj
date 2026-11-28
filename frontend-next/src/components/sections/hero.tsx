'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BlurFade } from '@/components/ui/blur-fade';
import { BorderBeam } from '@/components/ui/border-beam';
import { BrandLogo } from '@/components/ui/brand-logo';
import { Button } from '@/components/ui/button';
import { MotionImage } from '@/components/ui/motion-image';
import { ShimmerButton } from '@/components/ui/shimmer-button';
import { COMPANY_INFO, COMPLIANCE_CALENDAR, DOCUMENT_CHECKLISTS } from '@/data/mcs-content';
import { calculateEmi, formatInr } from '@/lib/calculators';

import { SITE_COPY, useSiteLanguage } from '@/lib/i18n';

type PreviewTab = 'calendar' | 'checklist' | 'emi';

const PREVIEW_TABS: Array<{ id: PreviewTab; label: string }> = [
  { id: 'calendar', label: 'Compliance Dates' },
  { id: 'checklist', label: 'Document Prep' },
  { id: 'emi', label: 'EMI Snapshot' },
];

const HERO_SCENES = [
  {
    src: '/images/editorial/hero_advisory_studio_1795861573417.jpg',
    alt: 'Mangal Consultancy Services executive advisory boardroom in Mumbai',
    title: 'Advisory, Taxation & Corporate Governance Desk',
    subtitle: 'Structured financial planning, audits & statutory support · Est. 1995',
  },
  {
    src: '/images/editorial/services_tax_audit_1795861574365.jpg',
    alt: 'Structured GST, audit, and taxation workbooks on consultant desk',
    title: 'GST, Accounting & Statutory Audit Support',
    subtitle: 'Reconciliations, return preparation & day-to-day ledger discipline',
  },
  {
    src: '/images/editorial/about_consultancy_office_1795861574204.jpg',
    alt: 'Senior financial consultants reviewing compliance files with clients',
    title: 'Dedicated Client & Housing Society Advisory',
    subtitle: 'Clear checklists and direct guidance from one dependable desk',
  },
  {
    src: '/images/editorial/wealth_banking_growth_1795861576113.jpg',
    alt: 'Modern financial district towers representing corporate banking and growth',
    title: 'Banking, NPA & Growth Capital Coordination',
    subtitle: 'Loan settlement planning, subsidies & long-term wealth protection',
  },
] as const;

export function Hero() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('calendar');
  const [sceneIdx, setSceneIdx] = useState(0);
  const [reelPaused, setReelPaused] = useState(false);
  const [mounted, setMounted] = useState(false);
  const reduced = useReducedMotion();
  const { lang } = useSiteLanguage();
  const copy = SITE_COPY[lang];

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || reduced || reelPaused) return;
    const timer = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % HERO_SCENES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [mounted, reduced, reelPaused]);

  const activeScene = HERO_SCENES[sceneIdx];

  const sampleEmi = calculateEmi({
    principal: 5_000_000,
    annualRate: 8.5,
    tenureYears: 20,
  });

  return (
    <section id="home" className="relative overflow-hidden pt-28 pb-20 sm:pt-36 sm:pb-28">
      {/* Subtle Aceternity grid backdrop */}
      <div
        aria-hidden="true"
        className="aceternity-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_55%_at_50%_15%,#000_40%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-cobalt/15 via-brand-orange/20 to-brand-plum/10 blur-[120px]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <BlurFade delay={0.04} inView>
            <p className="text-xs font-medium tracking-wide text-muted-foreground">
              {COMPANY_INFO.name} <span aria-hidden="true">·</span> Serving Mumbai since{' '}
              {COMPANY_INFO.establishedYear}
            </p>
          </BlurFade>

          <BlurFade delay={0.1} inView>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-[3.75rem]">
              {copy.heroHeadlineStart}{' '}
              <span className="bg-gradient-to-r from-brand-cobalt via-brand-orange to-brand-gold bg-clip-text text-transparent dark:from-blue-400 dark:via-orange-400 dark:to-amber-300">
                {copy.heroHeadlineAccent}
              </span>
            </h1>
          </BlurFade>

          <BlurFade delay={0.16} inView>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {copy.heroSubhead}
            </p>
          </BlurFade>

          <BlurFade delay={0.22} inView>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <ShimmerButton
                href="#contact"
                shimmerColor="#FDBA74"
                background="linear-gradient(135deg, #00429D 0%, #EA580C 100%)"
                borderRadius="0.5rem"
                className="h-11 px-6 text-sm font-semibold text-white"
              >
                {copy.bookConsultation}
                <ArrowRight className="ml-2 h-4 w-4" />
              </ShimmerButton>
              <Button asChild variant="outline" size="lg" className="h-11 rounded-lg px-6 text-sm">
                <Link href="#packages">{copy.heroSecondaryCta}</Link>
              </Button>
            </div>
          </BlurFade>
        </div>

        {/* Aceternity Productized Studio Interactive Showcase Frame */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-14 max-w-4xl"
        >
          <div className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_24px_70px_-28px_rgba(245,106,0,0.20)] dark:shadow-[0_24px_70px_-28px_rgba(0,0,0,0.85)]">
            <div
              aria-hidden="true"
              className="h-1 w-full bg-gradient-to-r from-brand-cobalt via-brand-orange to-brand-plum"
            />
            <BorderBeam size={200} duration={10} colorFrom="#F56A00" colorTo="#00429D" />

            <div className="flex flex-col justify-between gap-4 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:px-6">
              <div className="flex items-center gap-3.5">
                <BrandLogo size="md" />
                <div>
                  <h2 className="font-sans text-sm font-semibold text-foreground">
                    MCS Advisory Workspace
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Quick reference across filing schedules, checklists & repayment math
                  </p>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Workspace preview tabs"
                className="inline-flex items-center gap-1 rounded-lg bg-surface-muted p-1"
              >
                {PREVIEW_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-surface text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="relative border-b border-border"
              onMouseEnter={() => setReelPaused(true)}
              onMouseLeave={() => setReelPaused(false)}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeScene.src}
                  initial={mounted && !reduced ? { opacity: 0.4, scale: 1.03 } : false}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.4, scale: 0.99 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  <MotionImage
                    src={activeScene.src}
                    alt={activeScene.alt}
                    parallax
                    kenBurns
                    brandGlaze
                    brandAccentBar
                    scrim
                    captionTitle={activeScene.title}
                    captionSubtitle={activeScene.subtitle}
                    className="h-48 w-full sm:h-64"
                  />
                </motion.div>
              </AnimatePresence>

              <div className="absolute right-3 bottom-3.5 z-10 flex items-center gap-1.5 sm:right-4 sm:bottom-4">
                <div className="mr-1 flex items-center gap-1">
                  {HERO_SCENES.map((scene, idx) => (
                    <button
                      key={scene.src}
                      type="button"
                      onClick={() => setSceneIdx(idx)}
                      aria-label={`Show ${scene.title}`}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === sceneIdx
                          ? 'w-5 bg-gradient-to-r from-brand-orange to-brand-gold'
                          : 'w-1.5 bg-white/50 hover:bg-white/80'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSceneIdx((prev) => (prev - 1 + HERO_SCENES.length) % HERO_SCENES.length)
                  }
                  aria-label="Previous practice photo"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/25 bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-brand-orange/80"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSceneIdx((prev) => (prev + 1) % HERO_SCENES.length)}
                  aria-label="Next practice photo"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/25 bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-brand-orange/80"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <AnimatePresence mode="wait">
                {activeTab === 'calendar' && (
                  <motion.div
                    key="calendar"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="grid gap-3 sm:grid-cols-2"
                  >
                    {COMPLIANCE_CALENDAR.slice(0, 4).map((row) => (
                      <div
                        key={row.obligation}
                        className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background/60 px-4 py-3 text-xs"
                      >
                        <span className="font-medium text-foreground">{row.obligation}</span>
                        <span className="font-mono tabular-nums text-muted-foreground">
                          {row.schedule}
                        </span>
                      </div>
                    ))}
                  </motion.div>
                )}

                {activeTab === 'checklist' && (
                  <motion.div
                    key="checklist"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">
                        {DOCUMENT_CHECKLISTS.gst.label} — Starter Checklist
                      </span>
                      <Link
                        href="#knowledge"
                        className="font-medium text-accent hover:underline"
                      >
                        Open all checklists →
                      </Link>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {DOCUMENT_CHECKLISTS.gst.items.slice(0, 4).map((item, idx) => (
                        <div
                          key={item}
                          className="flex items-center gap-3 rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-xs text-muted-foreground"
                        >
                          <span className="font-mono text-[11px] font-semibold text-accent">
                            0{idx + 1}
                          </span>
                          <span className="text-foreground">{item}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'emi' && (
                  <motion.div
                    key="emi"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="grid gap-4 sm:grid-cols-3"
                  >
                    <div className="rounded-xl border border-border bg-background/60 p-4">
                      <span className="text-xs text-muted-foreground">
                        ₹50L · 8.50% · 20 Yrs
                      </span>
                      <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-foreground">
                        {formatInr(sampleEmi.emi)}
                      </div>
                      <span className="text-[11px] text-muted-foreground">Monthly EMI</span>
                    </div>
                    <div className="rounded-xl border border-border bg-background/60 p-4">
                      <span className="text-xs text-muted-foreground">Total Interest</span>
                      <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-foreground">
                        {formatInr(sampleEmi.totalInterest)}
                      </div>
                      <Link
                        href="#tools"
                        className="mt-1 inline-block text-[11px] font-medium text-accent hover:underline"
                      >
                        Open EMI & GST calculators →
                      </Link>
                    </div>
                    <div className="rounded-xl border border-border bg-background/60 p-4">
                      <span className="text-xs text-muted-foreground">Total Repayment</span>
                      <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-foreground">
                        {formatInr(sampleEmi.totalPayment)}
                      </div>
                      <span className="text-[11px] text-muted-foreground">Principal + Interest</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
