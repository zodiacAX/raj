'use client';

import { BlurFade } from '@/components/ui/blur-fade';
import { MotionImage } from '@/components/ui/motion-image';
import { NumberTicker } from '@/components/ui/number-ticker';
import { CLIENT_SEGMENTS, COMPANY_INFO } from '@/data/mcs-content';

export function TrustBar() {
  return (
    <section
      aria-label="Milestones and client segments"
      className="border-y border-border bg-surface/60 py-14"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Clean 4-column metric strip with hairline dividers */}
        <BlurFade inView>
          <div className="grid grid-cols-2 divide-y divide-border rounded-2xl border border-border bg-surface md:grid-cols-4 md:divide-x md:divide-y-0">
            <div className="p-6">
              <div className="font-display text-3xl font-semibold tabular-nums text-foreground">
                <NumberTicker value={COMPANY_INFO.establishedYear} startValue={1980} />
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Year established in Mumbai
              </p>
            </div>
            <div className="p-6">
              <div className="font-display text-3xl font-semibold tabular-nums text-foreground">
                <NumberTicker value={COMPANY_INFO.customersServed} />+
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Clients supported over 30 years
              </p>
            </div>
            <div className="p-6">
              <div className="font-display text-3xl font-semibold tabular-nums text-foreground">
                <NumberTicker value={COMPANY_INFO.serviceAreasCount} />
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Integrated consultancy practice areas
              </p>
            </div>
            <div className="p-6">
              <div className="font-display text-3xl font-semibold tabular-nums text-foreground">
                <NumberTicker value={3} /> Steps
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                Requirement, plan & coordinated execution
              </p>
            </div>
          </div>
        </BlurFade>

        {/* Who We Serve — 4-column visual segment grid */}
        <div className="mt-14">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-wide text-accent">Who We Serve</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Tailored consultancy for every stage
            </h2>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CLIENT_SEGMENTS.map((seg, idx) => (
              <BlurFade key={seg.label} delay={0.06 * idx} inView>
                <article className="group relative h-full overflow-hidden rounded-xl border border-border bg-surface transition-transform duration-200 hover:-translate-y-1">
                  <MotionImage
                    src={seg.image}
                    alt={seg.alt}
                    parallax
                    kenBurns
                    brandGlaze
                    brandAccentBar
                    scrim
                    captionTitle={seg.label}
                    className="aspect-[4/3] w-full"
                  />
                  <div className="p-4">
                    <p className="text-xs leading-relaxed text-muted-foreground">{seg.detail}</p>
                  </div>
                </article>
              </BlurFade>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
