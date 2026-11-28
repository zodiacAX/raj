'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BadgeIndianRupee,
  Briefcase,
  Building2,
  FileCheck,
  Landmark,
  Layers,
  Scale,
  Shield,
  Stamp,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';
import { BlurFade } from '@/components/ui/blur-fade';
import { MagicCard } from '@/components/ui/magic-card';
import { MotionImage } from '@/components/ui/motion-image';
import { SERVICES, type ServiceItem } from '@/data/mcs-content';
import { cn } from '@/lib/utils';

const SERVICE_ICONS: Record<string, typeof Briefcase> = {
  'gst-income-tax': BadgeIndianRupee,
  'accounting-audit': Layers,
  'dsc-roc': FileCheck,
  'society-accounting': Building2,
  'trademark-logo': Stamp,
  'banking-npa': Landmark,
  'govt-subsidy': Briefcase,
  'insurance-mf': Wallet,
  'legal-consultancy': Scale,
  'general-consultancy': Shield,
};

type FilterGroup = 'all' | 'tax' | 'corporate' | 'banking';

const FILTER_GROUPS: Array<{ id: FilterGroup; label: string }> = [
  { id: 'all', label: 'All Services (10)' },
  { id: 'tax', label: 'Tax & Accounts' },
  { id: 'corporate', label: 'Corporate & Legal' },
  { id: 'banking', label: 'Banking & Advisory' },
];

function matchesFilter(service: ServiceItem, filter: FilterGroup): boolean {
  if (filter === 'all') return true;
  if (filter === 'tax') {
    return ['gst-income-tax', 'accounting-audit', 'society-accounting'].includes(service.id);
  }
  if (filter === 'corporate') {
    return ['dsc-roc', 'trademark-logo', 'legal-consultancy', 'govt-subsidy'].includes(service.id);
  }
  return ['banking-npa', 'insurance-mf', 'general-consultancy'].includes(service.id);
}

export function ServicesBento({
  onSelectService,
}: {
  onSelectService?: (serviceCategory: string, title: string) => void;
}) {
  const [activeFilter, setActiveFilter] = useState<FilterGroup>('all');

  const handleDiscuss = (item: ServiceItem) => {
    onSelectService?.(item.enquiryCategory, item.title);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  const filtered = SERVICES.filter((svc) => matchesFilter(svc, activeFilter));

  return (
    <section id="services" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <BlurFade inView>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-accent">Practice Areas</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Consultancy solutions across ten core areas
              </h2>
              <p className="mt-3 text-base text-muted-foreground">
                Structured documentation, compliance filings, and advisory support—organised so you
                work with one dependable point of contact.
              </p>
            </div>
          </BlurFade>

          <div
            role="tablist"
            aria-label="Filter consultancy services"
            className="inline-flex flex-wrap gap-1 rounded-lg border border-border bg-surface-muted p-1"
          >
            {FILTER_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={activeFilter === group.id}
                onClick={() => setActiveFilter(group.id)}
                className="relative whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors"
              >
                {activeFilter === group.id && (
                  <motion.span
                    layoutId="service-filter-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-md bg-surface shadow-sm"
                  />
                )}
                <span
                  className={`relative z-10 ${
                    activeFilter === group.id
                      ? 'text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {group.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        <motion.div layout className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((service, idx) => {
              const Icon = SERVICE_ICONS[service.id] ?? Briefcase;
              const isWide =
                (activeFilter === 'all' && (service.featured || idx >= 8)) ||
                activeFilter === 'corporate';
              const spanClass = isWide ? 'lg:col-span-3' : 'lg:col-span-2';
              return (
                <motion.div
                  key={service.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(spanClass)}
                >
                  <MagicCard
                    gradientColor="rgba(245, 106, 0, 0.11)"
                    gradientFrom="#F56A00"
                    gradientTo="#00429D"
                    className="h-full rounded-xl border border-border bg-surface p-6 transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="flex h-full flex-col justify-between gap-5">
                      <div>
                        <MotionImage
                          src={service.image}
                          alt={service.imageAlt}
                          parallax
                          kenBurns
                          brandGlaze
                          brandAccentBar
                          scrim
                          captionTitle={service.visualIdea}
                          className="mb-5 aspect-[16/9] w-full rounded-lg border border-border/70"
                        />
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-medium text-muted-foreground">
                            {service.category}
                          </span>
                          <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                        </div>

                        <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-foreground">
                          <span className="mr-1.5 font-mono text-sm font-medium text-accent">
                            {service.code}.
                          </span>
                          {service.title}
                        </h3>

                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                          {service.featured ? service.details : service.summary}
                        </p>

                        <p className="mt-4 text-xs text-muted-foreground">
                          {service.tags.join(' · ')}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDiscuss(service)}
                        className="inline-flex w-fit items-center gap-1.5 whitespace-nowrap shrink-0 text-xs font-semibold text-foreground transition-colors hover:text-accent"
                      >
                        Discuss this service
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </MagicCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
