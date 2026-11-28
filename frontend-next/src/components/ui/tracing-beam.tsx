'use client';

import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function TracingBeam({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [svgHeight, setSvgHeight] = useState(420);
  const [mounted, setMounted] = useState(false);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.7', 'end 0.65'],
  });

  useEffect(() => {
    setMounted(true);
    if (!contentRef.current) return;
    const updateHeight = () => {
      if (contentRef.current) {
        setSvgHeight(contentRef.current.offsetHeight);
      }
    };
    updateHeight();
    window.addEventListener('resize', updateHeight);
    return () => window.removeEventListener('resize', updateHeight);
  }, []);

  const y1 = useSpring(useTransform(scrollYProgress, [0, 0.85], [24, svgHeight]), {
    stiffness: 350,
    damping: 45,
  });
  const y2 = useSpring(useTransform(scrollYProgress, [0, 1], [0, Math.max(40, svgHeight - 90)]), {
    stiffness: 350,
    damping: 45,
  });

  return (
    <div ref={ref} className={cn('relative mx-auto w-full', className)}>
      <div className="absolute -left-2 top-3 hidden md:block lg:-left-8" aria-hidden="true">
        <svg viewBox={`0 0 20 ${svgHeight}`} width="20" height={svgHeight} className="block">
          <path
            d={`M 10 0 V ${svgHeight}`}
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth="1.5"
          />
          <motion.path
            d={`M 10 0 V ${svgHeight}`}
            fill="none"
            stroke="url(#mcs-tracing-gradient)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <defs>
            <motion.linearGradient
              id="mcs-tracing-gradient"
              gradientUnits="userSpaceOnUse"
              x1="0"
              x2="0"
              y1={mounted ? y2 : 0}
              y2={mounted ? y1 : 24}
            >
              <stop stopColor="hsl(var(--brand-orange))" stopOpacity="0" />
              <stop stopColor="hsl(var(--brand-orange))" />
              <stop offset="0.5" stopColor="hsl(var(--brand-gold))" />
              <stop offset="0.85" stopColor="hsl(var(--brand-cobalt))" />
              <stop offset="1" stopColor="hsl(var(--brand-cobalt))" stopOpacity="0" />
            </motion.linearGradient>
          </defs>
        </svg>
      </div>
      <div ref={contentRef} className="md:pl-8 lg:pl-4">
        {children}
      </div>
    </div>
  );
}
