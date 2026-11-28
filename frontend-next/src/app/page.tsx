import { HomeClient } from '@/components/sections/home-client';
import { COMPANY_INFO, FAQS } from '@/data/mcs-content';
import { getSiteUrl } from '@/lib/site';

export default function HomePage() {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'LocalBusiness'],
        '@id': `${siteUrl}/#organization`,
        name: COMPANY_INFO.name,
        url: `${siteUrl}/`,
        foundingDate: String(COMPANY_INFO.establishedYear),
        telephone: '+91-99203-10129',
        email: COMPANY_INFO.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress:
            '38, Sonam Shopping Centre, Ground Floor, Old Golden Nest Circle, Mira Bhayandar Road, Bhayandar East',
          addressLocality: 'Mumbai',
          addressRegion: 'Maharashtra',
          postalCode: '401105',
          addressCountry: 'IN',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeClient />
    </>
  );
}
