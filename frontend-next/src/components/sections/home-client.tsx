'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { ContactSection } from '@/components/sections/contact-section';
import { FaqSection } from '@/components/sections/faq-section';
import {
  FinancialCalculators,
  type CalculatorTab,
} from '@/components/sections/financial-calculators';
import { Footer } from '@/components/sections/footer';
import { Hero } from '@/components/sections/hero';
import { Navbar } from '@/components/sections/navbar';
import { PackagesSection } from '@/components/sections/packages-section';
import { ProcessAndKnowledge } from '@/components/sections/process-why-us';
import { ReviewsSection } from '@/components/sections/reviews-section';
import { SearchDialog } from '@/components/sections/search-dialog';
import { ServicesBento } from '@/components/sections/services-bento';
import { TrustBar } from '@/components/sections/trust-bar';
import { trackAnalyticsEvent } from '@/lib/api';

const AiWidget = dynamic(
  () => import('@/components/sections/ai-widget').then((m) => m.AiWidget),
  { ssr: false }
);

export function HomeClient() {
  const [selectedService, setSelectedService] = useState<string>('');
  const [selectedNote, setSelectedNote] = useState<string>('');
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const [activeCalcTab, setActiveCalcTab] = useState<CalculatorTab>('emi');
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    trackAnalyticsEvent('page_view');
  }, []);

  return (
    <>
      <Navbar
        onSelectCalcTab={setActiveCalcTab}
        onOpenSearch={() => setSearchOpen(true)}
      />
      <main>
        <Hero />
        <TrustBar />
        <ServicesBento
          onSelectService={(category, title) => {
            setSelectedService(category);
            setSelectedNote(title);
          }}
        />
        <PackagesSection
          onSelectPackage={(category, packageName) => {
            setSelectedService(category);
            setSelectedNote(packageName);
          }}
        />
        <FinancialCalculators
          activeTab={activeCalcTab}
          onTabChange={setActiveCalcTab}
          onAskAi={(prompt) => setAiPrompt(prompt)}
          onUseInConsultation={(category, note) => {
            setSelectedService(category);
            setSelectedNote(note);
            document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
        <ProcessAndKnowledge />
        <ReviewsSection />
        <FaqSection />
        <ContactSection preselectedService={selectedService} preselectedNote={selectedNote} />
      </main>
      <Footer onOpenSearch={() => setSearchOpen(true)} />
      <SearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        onSelectCalcTab={setActiveCalcTab}
      />
      <AiWidget externalPrompt={aiPrompt} onClearExternalPrompt={() => setAiPrompt('')} />
    </>
  );
}
