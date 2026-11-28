'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { BlurFade } from '@/components/ui/blur-fade';
import { FAQS } from '@/data/mcs-content';

export function FaqSection() {
  return (
    <section id="faqs" className="border-t border-border bg-surface/50 py-20 md:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <BlurFade inView>
          <div className="text-center">
            <p className="text-xs font-semibold tracking-wide text-accent">
              Frequently Asked Questions
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Good to know before you begin
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              Clear answers about getting started with Mangal Consultancy Services.
            </p>
          </div>
        </BlurFade>

        <Accordion type="single" collapsible className="mt-10 space-y-2.5">
          {FAQS.map((item, idx) => (
            <AccordionItem
              key={item.q}
              value={`faq-${idx}`}
              className="rounded-xl border border-border bg-surface px-5"
            >
              <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:no-underline sm:text-base">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
