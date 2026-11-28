'use client';

import { useEffect, useState } from 'react';

export type SiteLang = 'en' | 'hi';

export const LANG_STORAGE_KEY = 'mcs-site-lang';
export const LANG_EVENT = 'mcs-lang-change';

export function useSiteLanguage() {
  const [lang, setLang] = useState<SiteLang>('en');

  useEffect(() => {
    const sync = () => {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      const next: SiteLang = saved === 'hi' ? 'hi' : 'en';
      setLang(next);
      document.documentElement.lang = next;
    };
    sync();
    window.addEventListener(LANG_EVENT, sync);
    return () => window.removeEventListener(LANG_EVENT, sync);
  }, []);

  const toggleLang = () => {
    const next: SiteLang = lang === 'en' ? 'hi' : 'en';
    window.localStorage.setItem(LANG_STORAGE_KEY, next);
    document.documentElement.lang = next;
    window.dispatchEvent(new Event(LANG_EVENT));
  };

  return { lang, toggleLang, isHi: lang === 'hi' };
}

export const SITE_COPY = {
  en: {
    brandHeader: 'Mangal Consultancy',
    drawerHome: 'Home',
    drawerServices: 'Our Services',
    drawerEmi: 'MCS - EMI Calculator',
    drawerResilience: 'MCS - EMI Resilience Lab',
    drawerAnalytics: 'MCS - Financial Analytics',
    drawerHealth: 'MCS - Financial Health Score',
    drawerKnowledge: 'Knowledge Centre',
    drawerEnquiry: 'Enquiry',
    drawerReviews: 'Reviews',
    drawerFaq: 'FAQ',
    drawerContact: 'Contact Us',
    drawerAbout: 'About Us',
    searchLabel: 'Search',
    switchLangLabel: 'हिन्दी',
    bookConsultation: 'Book Consultation',
    navServices: 'Services',
    navCalculators: 'Calculators',
    navKnowledge: 'Knowledge',
    navReviews: 'Reviews',
    navFaq: 'FAQ',
    heroHeadlineStart: 'Business & financial compliance,',
    heroHeadlineAccent: 'structured for clarity.',
    heroSubhead:
      'One dedicated team for GST, income tax, book-keeping, ROC filings, co-operative society audits, and banking documentation—built for individuals, societies, and MSMEs.',
    heroSecondaryCta: 'View Engagement Scopes',
    toolsEyebrow: 'Interactive Financial Tools',
    toolsTitle: 'Calculators, Resilience Lab & Financial Analytics',
    toolsSubtitle:
      'Run private EMI projections, household cash-flow stress tests, health scoring, and GST splits right in your browser.',
  },
  hi: {
    brandHeader: 'मंगल कन्सल्टन्सी',
    drawerHome: 'होम',
    drawerServices: 'हमारी सेवाएँ',
    drawerEmi: 'MCS - EMI कैलकुलेटर',
    drawerResilience: 'MCS - EMI रेज़िलिएंस लैब',
    drawerAnalytics: 'MCS - वित्तीय विश्लेषण',
    drawerHealth: 'MCS - वित्तीय स्वास्थ्य स्कोर',
    drawerKnowledge: 'ज्ञान केंद्र (Knowledge Centre)',
    drawerEnquiry: 'पूछताछ (Enquiry)',
    drawerReviews: 'समीक्षाएँ (Reviews)',
    drawerFaq: 'सामान्य प्रश्न (FAQ)',
    drawerContact: 'संपर्क करें',
    drawerAbout: 'हमारे बारे में',
    searchLabel: 'खोजें (Search)',
    switchLangLabel: 'English',
    bookConsultation: 'परामर्श बुक करें',
    navServices: 'सेवाएँ',
    navCalculators: 'कैलकुलेटर',
    navKnowledge: 'ज्ञान केंद्र',
    navReviews: 'समीक्षाएँ',
    navFaq: 'प्रश्न',
    heroHeadlineStart: 'व्यवसाय और वित्तीय अनुपालन,',
    heroHeadlineAccent: 'स्पष्टता के साथ व्यवस्थित।',
    heroSubhead:
      'GST, आयकर, बहीखाता, ROC फाइलिंग, को-ऑपरेटिव सोसायटी ऑडिट और बैंकिंग दस्तावेज़ों के लिए एक समर्पित टीम — व्यक्तियों, सोसायटियों और MSMEs के लिए।',
    heroSecondaryCta: 'सेवा पैकेज देखें',
    toolsEyebrow: 'इंटरैक्टिव वित्तीय उपकरण',
    toolsTitle: 'EMI कैलकुलेटर, रेज़िलिएंस लैब और वित्तीय विश्लेषण',
    toolsSubtitle:
      'सीधे अपने ब्राउज़र में EMI अनुमान, तनाव-परीक्षण (Stress Test), स्वास्थ्य स्कोर और GST गणना करें।',
  },
} as const;
