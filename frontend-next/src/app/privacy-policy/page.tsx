import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/sections/footer';
import { BrandLogo } from '@/components/ui/brand-logo';
import { COMPANY_INFO } from '@/data/mcs-content';

export const metadata: Metadata = {
  title: `Privacy Policy | ${COMPANY_INFO.name}`,
  description: `Privacy Policy of ${COMPANY_INFO.name}`,
  alternates: { canonical: '/privacy-policy' },
};

export default function PrivacyPolicyPage() {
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
          Website Information
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium">Privacy Policy</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          For visitors and people contacting {COMPANY_INFO.name}
        </p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-muted-foreground">
          <section>
            <h2 className="font-display text-xl font-medium text-foreground">
              Information you choose to share
            </h2>
            <p className="mt-2">
              If you submit an enquiry, we may receive the contact details and service-related
              information you enter, such as your name, email address, phone number, and the nature
              of your request. If you submit a public review, the name, rating, and review text you
              provide may be displayed on this website.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-medium text-foreground">
              How information is used
            </h2>
            <p className="mt-2">
              Information submitted through the website is used to receive, understand, and respond
              to enquiries, coordinate requested assistance, maintain and moderate customer reviews,
              and operate or improve the website.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-medium text-foreground">
              Website service providers
            </h2>
            <p className="mt-2">
              This website uses third-party technical service providers for hosting, enquiry
              processing, AI educational chat, and review functionality. Information submitted through
              these features may be processed to operate the relevant service.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-medium text-foreground">
              Share only what is necessary
            </h2>
            <p className="mt-2">
              Please do not submit passwords, OTPs, payment card details, full bank account
              credentials, identity-document numbers, or confidential financial records through a
              general website enquiry or public review form.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-medium text-foreground">
              Requests and questions
            </h2>
            <p className="mt-2">
              For questions about information submitted through this website, contact{' '}
              <a href={`mailto:${COMPANY_INFO.email}`} className="text-accent underline">
                {COMPANY_INFO.email}
              </a>{' '}
              or call{' '}
              <a href={COMPANY_INFO.phoneHref} className="text-accent underline">
                {COMPANY_INFO.phoneDisplay}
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
