import type { Metadata, Viewport } from 'next';
import { JetBrains_Mono, Outfit, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import type { ReactNode } from 'react';
import { AppProviders } from '@/components/providers/smooth-scroll';
import { COMPANY_INFO } from '@/data/mcs-content';
import { getSiteUrl } from '@/lib/site';
import './globals.css';

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

const siteUrl = getSiteUrl();

export const viewport: Viewport = {
  themeColor: '#00429D',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${COMPANY_INFO.name} | Business & Financial Solutions`,
  description:
    'Consultancy, compliance, accounting, audit, GST, taxation, banking and legal-related documentation support for individuals, societies and businesses. Serving since 1995.',
  icons: {
    icon: '/assets/aistudio/mcs-brand-logo_af3be065.jpg',
    apple: '/assets/aistudio/mcs-brand-logo_af3be065.jpg',
  },
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    siteName: COMPANY_INFO.name,
    title: `${COMPANY_INFO.name} | Business & Financial Solutions`,
    description:
      'Consultancy, compliance, accounting, audit, taxation and business support for individuals, societies and businesses. Serving people since 1995.',
    url: `${siteUrl}/`,
  },
  twitter: {
    card: 'summary',
    title: COMPANY_INFO.name,
    description:
      'Consultancy, compliance, accounting, audit and taxation support. Serving people since 1995.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('mcs-site-theme');var dark=t?t==='dark':true;document.documentElement.classList.toggle('dark',dark);}catch(e){document.documentElement.classList.add('dark');}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <Script id="mcs-theme-init" strategy="beforeInteractive">
          {THEME_INIT_SCRIPT}
        </Script>
        <a
          href="#home"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
        >
          Skip to main content
        </a>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
