'use client';

import { BookOpen, Calendar, CheckSquare, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { BlurFade } from '@/components/ui/blur-fade';
import { BrandLogo } from '@/components/ui/brand-logo';
import { Button } from '@/components/ui/button';
import { MotionImage } from '@/components/ui/motion-image';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TracingBeam } from '@/components/ui/tracing-beam';
import {
  COMPLIANCE_CALENDAR,
  DOCUMENT_CHECKLISTS,
  KNOWLEDGE_GUIDES,
  PROCESS_STEPS,
  WHY_MCS_PILLARS,
} from '@/data/mcs-content';

export function ProcessAndKnowledge() {
  const [checklistKey, setChecklistKey] = useState<string>('gst');
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const currentChecklist = DOCUMENT_CHECKLISTS[checklistKey] ?? DOCUMENT_CHECKLISTS.gst;

  const toggleItem = (item: string) => {
    const id = `${checklistKey}:${item}`;
    setCheckedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = currentChecklist.items.filter(
    (item) => checkedItems[`${checklistKey}:${item}`]
  ).length;

  return (
    <>
      <section id="about" className="border-t border-border py-20 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="lg:col-span-5">
            <BlurFade inView>
              <div className="overflow-hidden rounded-2xl border border-border bg-primary text-primary-foreground shadow-[0_20px_50px_-24px_rgba(0,66,157,0.45)]">
                <div
                  aria-hidden="true"
                  className="h-1 w-full bg-gradient-to-r from-brand-orange via-brand-gold to-blue-400"
                />
                <div className="p-7">
                  <div className="flex items-center gap-3.5">
                    <BrandLogo size="lg" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                        One Point of Contact
                      </p>
                      <p className="mt-0.5 text-xs opacity-85">Est. 1995 · Mumbai</p>
                    </div>
                  </div>
                  <h2 className="mt-5 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                    Multiple services. A simpler experience.
                  </h2>
                <p className="mt-3 text-sm leading-relaxed opacity-85">
                  We make complex compliance and financial processes easier to understand by offering
                  organised guidance, responsive communication, and practical support.
                </p>
                <ul className="mt-5 grid gap-2 text-xs font-medium opacity-90 sm:grid-cols-2 lg:grid-cols-1">
                  <li>· Client-focused assistance since 1995</li>
                  <li>· Clear document checklists upfront</li>
                  <li>· Structured filings &amp; reconciliations</li>
                  <li>· Coordination with authorised professionals</li>
                </ul>
                </div>
              </div>
            </BlurFade>
          </div>

          <div className="lg:col-span-7">
            <BlurFade inView delay={0.05}>
              <MotionImage
                src="/images/editorial/about_consultancy_office_1795861574204.jpg"
                alt="Mangal Consultancy Services senior advisors reviewing client compliance documents"
                parallax
                kenBurns
                brandGlaze
                brandAccentBar
                scrim
                captionTitle="Dedicated Client Advisory"
                captionSubtitle="Direct coordination across taxation, audits, housing societies & corporate filings"
                className="mb-6 aspect-[16/9] w-full rounded-2xl border border-border"
              />
              <p className="text-xs font-semibold tracking-wide text-accent">About Us</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Support built around your requirements
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                Mangal Consultancy Services Pvt. Ltd. has been serving Mumbai since 1995—supporting
                individuals, co-operative housing societies, and businesses with DSC, ROC compliance,
                society accounting and auditing, GST, Income Tax, trademark registration, day-to-day
                accounts, government subsidies, NPA &amp; bank-loan settlement coordination, legal
                documentation support, insurance, and mutual-fund services.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="#contact"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Connect With Us
                </a>
                <a
                  href="#services"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-surface px-5 text-xs font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  Explore 10 Practice Areas
                </a>
              </div>
            </BlurFade>
          </div>
        </div>
      </section>

      <section id="process" className="border-y border-border bg-surface/50 py-20 md:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <BlurFade inView>
              <p className="text-xs font-semibold tracking-wide text-accent">How We Work</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                A predictable three-step process
              </h2>
              <p className="mt-4 text-base text-muted-foreground">
                Every engagement follows a clear workflow designed to keep requirements,
                documents, and timelines transparent from day one.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {WHY_MCS_PILLARS.map((pillar) => (
                  <div
                    key={pillar.title}
                    className="rounded-xl border border-border bg-surface p-4"
                  >
                    <h3 className="font-sans text-sm font-semibold text-foreground">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            </BlurFade>
          </div>

          <div className="lg:col-span-7">
            <TracingBeam>
              <div className="space-y-5">
                {PROCESS_STEPS.map((item, idx) => (
                  <BlurFade key={item.step} delay={0.07 * idx} inView>
                    <div className="rounded-xl border border-border bg-surface p-6">
                      <p className="font-mono text-xs font-semibold text-accent">
                        {item.step} · {item.tag}
                      </p>
                      <h3 className="mt-2 font-display text-xl font-semibold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </BlurFade>
                ))}
              </div>
            </TracingBeam>
          </div>
        </div>
      </section>

      <section id="knowledge-centre" className="py-20 md:py-28">
        <div id="knowledge" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <BlurFade inView>
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-accent">
                Knowledge Centre & Compliance Prep
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Practical guidance for everyday compliance
              </h2>
              <p className="mt-3 text-base text-muted-foreground">
                Introductory checklists, general recurring statutory dates, and interactive document
                preparation guides.
              </p>
            </div>
          </BlurFade>

          <Tabs defaultValue="guides" className="mt-10">
            <TabsList className="grid w-full max-w-md grid-cols-3 rounded-lg">
              <TabsTrigger value="guides" className="gap-1.5 text-xs sm:text-sm">
                <BookOpen className="h-3.5 w-3.5" /> Guides
              </TabsTrigger>
              <TabsTrigger value="calendar" className="gap-1.5 text-xs sm:text-sm">
                <Calendar className="h-3.5 w-3.5" /> Calendar
              </TabsTrigger>
              <TabsTrigger value="checklist" className="gap-1.5 text-xs sm:text-sm">
                <CheckSquare className="h-3.5 w-3.5" /> Checklist
              </TabsTrigger>
            </TabsList>

            <TabsContent value="guides" className="mt-6">
              <div className="grid gap-5 md:grid-cols-2">
                {KNOWLEDGE_GUIDES.map((guide) => (
                  <article
                    key={guide.id}
                    className="rounded-xl border border-border bg-surface p-6"
                  >
                    <p className="text-xs font-semibold text-accent">{guide.tag}</p>
                    <h3 className="mt-2 font-display text-lg font-semibold text-foreground">
                      {guide.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">{guide.summary}</p>
                    <ol className="mt-4 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-muted-foreground">
                      {guide.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                    <p className="mt-4 border-t border-border pt-3 text-[11px] text-muted-foreground">
                      <strong className="text-foreground">Note:</strong> {guide.note}
                    </p>
                  </article>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="calendar" className="mt-6">
              <div className="rounded-xl border border-border bg-surface p-6">
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Common Recurring Compliance Dates
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  General planning reference only. Always verify current notifications on official
                  portals.
                </p>
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-xs font-semibold text-muted-foreground">
                        <th className="py-3 pr-4">Compliance</th>
                        <th className="py-3">Usual Planning Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {COMPLIANCE_CALENDAR.map((row) => (
                        <tr key={row.obligation} className="border-b border-border/60">
                          <td className="py-3 pr-4 font-medium text-foreground">
                            {row.obligation}
                          </td>
                          <td className="py-3 font-mono text-xs tabular-nums text-muted-foreground">
                            {row.schedule}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-5 flex flex-wrap gap-5 text-xs font-semibold text-accent">
                  <a href="https://www.gst.gov.in/" target="_blank" rel="noopener noreferrer">
                    GST Portal ↗
                  </a>
                  <a href="https://www.incometax.gov.in/" target="_blank" rel="noopener noreferrer">
                    Income Tax Portal ↗
                  </a>
                  <a href="https://www.mca.gov.in/" target="_blank" rel="noopener noreferrer">
                    MCA Portal ↗
                  </a>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="checklist" className="mt-6">
              <div className="rounded-xl border border-border bg-surface p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-foreground">
                      Smart Document Checklist
                    </h3>
                    <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                      {completedCount} of {currentChecklist.items.length} items checked. Do not
                      share passwords or OTPs.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Select service checklist"
                      value={checklistKey}
                      onChange={(e) => setChecklistKey(e.target.value)}
                      className="h-9 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground"
                    >
                      {Object.entries(DOCUMENT_CHECKLISTS).map(([key, cfg]) => (
                        <option key={key} value={key}>
                          {cfg.label}
                        </option>
                      ))}
                    </select>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-9 rounded-lg"
                      onClick={() => setCheckedItems({})}
                    >
                      <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
                    </Button>
                  </div>
                </div>

                <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                  {currentChecklist.items.map((item) => {
                    const checked = Boolean(checkedItems[`${checklistKey}:${item}`]);
                    return (
                      <label
                        key={item}
                        className="flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-background/60 p-3.5 text-sm transition-colors hover:border-accent/50"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleItem(item)}
                          className="h-4 w-4 rounded border-border accent-accent"
                        />
                        <span
                          className={
                            checked ? 'line-through text-muted-foreground' : 'text-foreground'
                          }
                        >
                          {item}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </>
  );
}
