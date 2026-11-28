import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/sections/footer';
import { BrandLogo } from '@/components/ui/brand-logo';
import { COMPANY_INFO } from '@/data/mcs-content';

export const metadata: Metadata = {
  title: `Disclaimer | ${COMPANY_INFO.name}`,
  description: `Disclaimer of ${COMPANY_INFO.name}`,
  alternates: { canonical: '/disclaimer' },
};

export default function DisclaimerPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-surface py-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-display text-lg font-semibold text-foreground"
          >
            <BrandLogo size="sm" />
            <span>{COMPANY_INFO.name}</span>
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-border px-4 py-1.5 text-xs font-semibold hover:bg-surface-muted"
          >
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent">
          Important Information
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium">Disclaimer</h1>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-muted-foreground">
          <section>
            <h2 className="font-display text-xl font-medium text-foreground">
              General information
            </h2>
            <p className="mt-2">
              Content on this website is provided for general information about the service areas of{' '}
              {COMPANY_INFO.name} It is not, by itself, legal, tax, investment, insurance, or
              other professional advice for a specific matter.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-medium text-foreground">
              Service scope and professional authorisation
            </h2>
            <p className="mt-2">
              Service descriptions are indicative and do not guarantee acceptance, approval,
              registration, settlement, a particular result, or a specific completion timeline.
              Matters requiring a licence, statutory registration, or professional authorisation are
              handled only through appropriately qualified or authorised professionals, wherever
              applicable.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-medium text-foreground">
              Individual requirements
            </h2>
            <p className="mt-2">
              Requirements, fees, documents, eligibility, and timelines may vary depending on the
              facts of a matter, applicable law, regulatory requirements, and institutional
              policies.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-medium text-foreground">External websites</h2>
            <p className="mt-2">
              Links to third-party websites are provided for convenience. {COMPANY_INFO.name} does
              not control and is not responsible for the content, availability, or privacy practices
              of external websites.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-medium text-foreground">Contact</h2>
            <p className="mt-2">
              For clarification about a service or this disclaimer, contact{' '}
              <a href={`mailto:${COMPANY_INFO.email}`} className="text-accent underline">
                {COMPANY_INFO.email}
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
