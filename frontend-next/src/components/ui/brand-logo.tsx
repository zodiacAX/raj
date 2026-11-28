'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

type BrandLogoSize = 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<BrandLogoSize, string> = {
  sm: 'h-8 w-10 rounded-md p-0.5',
  md: 'h-10 w-[52px] rounded-lg p-1',
  lg: 'h-14 w-[74px] rounded-xl p-1.5',
};

export function BrandLogo({
  size = 'sm',
  className,
}: {
  size?: BrandLogoSize;
  className?: string;
}) {
  const [errored, setErrored] = useState(false);

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden border border-border/80 bg-white shadow-xs',
        SIZE_CLASSES[size],
        className
      )}
    >
      {errored ? (
        <svg
          viewBox="0 0 80 60"
          className="h-full w-full"
          role="img"
          aria-label="Mangal Consultancy Services Pvt. Ltd. logo"
        >
          <rect x="6" y="14" width="16" height="24" rx="3" fill="#00429D" />
          <rect x="28" y="20" width="16" height="18" rx="3" fill="#F56A00" />
          <rect x="50" y="8" width="16" height="30" rx="3" fill="#00429D" />
          <path
            d="M4 40 L22 28 L34 38 L74 16"
            fill="none"
            stroke="#6A0E80"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="40"
            y="55"
            textAnchor="middle"
            fontSize="16"
            fontWeight="800"
            fill="#9E7300"
            fontFamily="sans-serif"
          >
            MCS
          </text>
        </svg>
      ) : (
        <img
          src="/assets/aistudio/mcs-brand-logo_af3be065.jpg"
          alt="Mangal Consultancy Services Pvt. Ltd. logo"
          referrerPolicy="no-referrer"
          onError={() => setErrored(true)}
          className="h-full w-full object-contain"
        />
      )}
    </span>
  );
}
