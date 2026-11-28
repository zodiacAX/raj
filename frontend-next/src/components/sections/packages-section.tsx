'use client';

import { ArrowRight, Check } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BlurFade } from '@/components/ui/blur-fade';
import { BorderBeam } from '@/components/ui/border-beam';
import {
  DOCUMENT_CHECKLISTS,
  ENGAGEMENT_PACKAGES,
  type EngagementPackage,
} from '@/data/mcs-content';

const ENTITY_OPTIONS = [
  { id: 'individual', label: 'Individual / Salaried', defaultServices: ['itr'] },
  { id: 'society', label: 'Co-operative Housing Society', defaultServices: ['society', 'accounts'] },
  { id: 'msme', label: 'MSME / Proprietor', defaultServices: ['gst', 'accounts'] },
  { id: 'corporate', label: 'Pvt Ltd / LLP', defaultServices: ['roc', 'gst'] },
] as const;

const SCOPE_OPTIONS = [
  { key: 'gst', label: 'GST Filings & Registration', category: 'Accounting & Taxation' },
  { key: 'itr', label: 'Income Tax Return', category: 'Accounting & Taxation' },
  { key: 'accounts', label: 'Accounting & Audit Prep', category: 'Accounting & Taxation' },
  { key: 'roc', label: 'ROC / DSC Compliance', category: 'Documentation Services' },
  { key: 'society', label: 'Housing Society Audit', category: 'Accounting & Taxation' },
] as const;

export function PackagesSection({
  onSelectPackage,
}: {
  onSelectPackage?: (serviceCategory: string, packageName: string) => void;
}) {
  const [entityId, setEntityId] = useState<(typeof ENTITY_OPTIONS)[number]['id']>('msme');
  const [selectedScopes, setSelectedScopes] = useState<string[]>(['gst', 'accounts']);

  const handleSelect = (pkg: EngagementPackage) => {
    onSelectPackage?.(pkg.enquiryCategory, pkg.name);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleEntityChange = (id: (typeof ENTITY_OPTIONS)[number]['id']) => {
    setEntityId(id);
    const found = ENTITY_OPTIONS.find((e) => e.id === id);
    if (found) {
      setSelectedScopes([...found.defaultServices]);
    }
  };

  const toggleScope = (key: string) => {
    setSelectedScopes((prev) =>
      prev.includes(key)
        ? prev.length > 1
          ? prev.filter((item) => item !== key)
          : prev
        : [...prev, key]
    );
  };

  const combinedChecklist = useMemo(() => {
    const items = new Set<string>();
    for (const key of selectedScopes) {
      const checklist = DOCUMENT_CHECKLISTS[key];
      if (checklist) {
        checklist.items.forEach((doc) => items.add(doc));
      }
    }
    return Array.from(items);
  }, [selectedScopes]);

  const handleSendEstimatedScope = () => {
    const entityLabel = ENTITY_OPTIONS.find((e) => e.id === entityId)?.label ?? 'Client';
    const scopeLabels = SCOPE_OPTIONS.filter((s) => selectedScopes.includes(s.key))
      .map((s) => s.label)
      .join(', ');
    const primaryCategory =
      SCOPE_OPTIONS.find((s) => selectedScopes.includes(s.key))?.category ??
      'Business Consultancy';
    onSelectPackage?.(primaryCategory, `${entityLabel} (${scopeLabels})`);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="packages" className="border-t border-border bg-surface/50 py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <BlurFade inView>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-wide text-accent">
              Productized Engagement Scopes
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Clear scopes tailored to how you operate
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              Choose an engagement track matching your entity. Applicable fees and statutory charges
              are shared upfront after reviewing your documents.
            </p>
          </div>
        </BlurFade>

        <div className="mt-12 grid gap-6 lg:grid-cols-3 lg:items-stretch">
          {ENGAGEMENT_PACKAGES.map((pkg) => (
            <article
              key={pkg.id}
              className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-surface p-7 ${
                pkg.highlighted
                  ? 'border-brand-orange/50 shadow-[0_20px_60px_-25px_rgba(245,106,0,0.22)]'
                  : 'border-border'
              }`}
            >
              {pkg.highlighted && (
                <BorderBeam size={170} duration={10} colorFrom="#F56A00" colorTo="#00429D" />
              )}

              <div>
                <p
                  className={`text-xs font-semibold ${
                    pkg.highlighted ? 'text-brand-orange' : 'text-muted-foreground'
                  }`}
                >
                  {pkg.tier}
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground">
                  {pkg.name}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {pkg.summary}
                </p>

                <div className="my-6 border-t border-border" />

                <ul className="space-y-3 text-sm text-foreground">
                  {pkg.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      <span className="text-xs leading-relaxed text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleSelect(pkg)}
                className={`mt-8 inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 text-xs font-semibold transition-opacity hover:opacity-90 ${
                  pkg.highlighted
                    ? 'bg-gradient-to-r from-brand-cobalt to-brand-orange text-white shadow-sm'
                    : 'border border-border bg-background text-foreground hover:bg-surface-muted'
                }`}
              >
                {pkg.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </article>
          ))}
        </div>

        {/* Interactive Scope & Document Readiness Builder */}
        <div className="mt-10 rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-wide text-accent">
                Interactive Scope Builder
              </p>
              <h3 className="mt-1.5 font-display text-xl font-semibold text-foreground">
                See what documents to prepare before you call
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Select your entity type and practice areas to assemble a consolidated starter
                checklist.
              </p>

              <div className="mt-5">
                <span className="block text-xs font-medium text-muted-foreground">
                  1. Entity type
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ENTITY_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleEntityChange(opt.id)}
                      className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        entityId === opt.id
                          ? 'border-accent bg-accent/10 text-foreground'
                          : 'border-border bg-background text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                <span className="block text-xs font-medium text-muted-foreground">
                  2. Required areas
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {SCOPE_OPTIONS.map((scope) => {
                    const active = selectedScopes.includes(scope.key);
                    return (
                      <button
                        key={scope.key}
                        type="button"
                        onClick={() => toggleScope(scope.key)}
                        className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-background text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {scope.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-border bg-background/60 p-5 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                  <span className="text-xs font-semibold text-foreground">
                    Consolidated Starter Documents
                  </span>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {combinedChecklist.length} items
                  </span>
                </div>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {combinedChecklist.slice(0, 8).map((doc) => (
                    <li
                      key={doc}
                      className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <span className="text-[11px] text-muted-foreground">
                  Do not upload sensitive files until scope is confirmed.
                </span>
                <button
                  type="button"
                  onClick={handleSendEstimatedScope}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Send Scope to Consultation
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
