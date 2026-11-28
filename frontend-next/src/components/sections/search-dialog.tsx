'use client';

import { ArrowUpRight, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CalculatorTab } from '@/components/sections/financial-calculators';
import {
  ENGAGEMENT_PACKAGES,
  FAQS,
  KNOWLEDGE_GUIDES,
  SERVICES,
} from '@/data/mcs-content';
import { trackAnalyticsEvent } from '@/lib/api';

interface SearchEntry {
  id: string;
  category: string;
  title: string;
  snippet: string;
  href: string;
  calcTab?: CalculatorTab;
}

const TOOL_ENTRIES: SearchEntry[] = [
  {
    id: 'tool-emi',
    category: 'Calculator',
    title: 'MCS - EMI Calculator',
    snippet: 'Loan EMI, interest split donut, prepayment savings & year-by-year amortization schedule.',
    href: '#tools',
    calcTab: 'emi',
  },
  {
    id: 'tool-resilience',
    category: 'Calculator',
    title: 'MCS - EMI Resilience Lab',
    snippet: 'Test how comfortably your household carries a loan under income drops or rate hikes.',
    href: '#tools',
    calcTab: 'resilience',
  },
  {
    id: 'tool-analytics',
    category: 'Analytics',
    title: 'MCS - Financial Analytics',
    snippet: 'Health snapshot, stress testing, emergency planner, affordability predictor & debt analyzer.',
    href: '#tools',
    calcTab: 'analytics',
  },
  {
    id: 'tool-health',
    category: 'Calculator',
    title: 'MCS - Financial Health Score',
    snippet: 'Score EMI burden, monthly savings rate, emergency runway, and expense control.',
    href: '#tools',
    calcTab: 'health',
  },
  {
    id: 'tool-gst',
    category: 'Calculator',
    title: 'GST Estimator',
    snippet: 'Calculate exclusive or inclusive GST with CGST/SGST and IGST breakdown.',
    href: '#tools',
    calcTab: 'gst',
  },
];

const STATIC_ENTRIES: SearchEntry[] = [
  ...TOOL_ENTRIES,
  ...SERVICES.map((svc) => ({
    id: `svc-${svc.id}`,
    category: 'Service',
    title: svc.title,
    snippet: svc.summary,
    href: '#services',
  })),
  ...ENGAGEMENT_PACKAGES.map((pkg) => ({
    id: `pkg-${pkg.id}`,
    category: 'Scope',
    title: pkg.name,
    snippet: pkg.summary,
    href: '#packages',
  })),
  ...KNOWLEDGE_GUIDES.map((guide) => ({
    id: `guide-${guide.id}`,
    category: 'Knowledge Centre',
    title: guide.title,
    snippet: guide.summary,
    href: '#knowledge-centre',
  })),
  ...FAQS.map((faq, idx) => ({
    id: `faq-${idx}`,
    category: 'FAQ',
    title: faq.q,
    snippet: faq.a,
    href: '#faqs',
  })),
  {
    id: 'sec-about',
    category: 'Company',
    title: 'About Us · Serving Mumbai since 1995',
    snippet: 'Mangal Consultancy Services Pvt. Ltd. — one point of contact across 10 core service areas.',
    href: '#about',
  },
  {
    id: 'sec-reviews',
    category: 'Reviews',
    title: 'Customer Reviews & Feedback',
    snippet: 'Read verified reviews and share your experience with Mangal Consultancy Services.',
    href: '#reviews',
  },
  {
    id: 'sec-contact',
    category: 'Contact',
    title: 'Enquiry & Office Address (Bhayandar East, Mumbai)',
    snippet: '38, Sonam Shopping Centre, Mira Bhayandar Road, +91 99203 10129, mangal.cspl@gmail.com.',
    href: '#enquiry',
  },
];

export function SearchDialog({
  open,
  onOpenChange,
  onSelectCalcTab,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectCalcTab: (tab: CalculatorTab) => void;
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      const id = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(id);
    }
    setQuery('');
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return STATIC_ENTRIES.slice(0, 10);
    return STATIC_ENTRIES.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.snippet.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [query]);

  const handleSelect = (entry: SearchEntry) => {
    trackAnalyticsEvent('global_search');
    if (entry.calcTab) {
      onSelectCalcTab(entry.calcTab);
    }
    onOpenChange(false);
    setTimeout(() => {
      const targetId = entry.href.replace(/^#/, '');
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search MCS website"
      className="fixed inset-0 z-[70] flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services, EMI lab, GST, ROC, housing societies, FAQs…"
            aria-label="Search website query"
            className="h-9 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close search"
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-muted-foreground">
              No matching pages or services found. Try terms like &ldquo;GST&rdquo;, &ldquo;ROC&rdquo;,
              &ldquo;EMI&rdquo;, &ldquo;Society&rdquo;, or &ldquo;NPA&rdquo;.
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item)}
                    className="flex w-full items-start justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors hover:bg-surface-muted"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-accent">
                        <span className="font-semibold">{item.category}</span>
                      </div>
                      <p className="mt-0.5 text-sm font-semibold text-foreground">{item.title}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                        {item.snippet}
                      </p>
                    </div>
                    <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
