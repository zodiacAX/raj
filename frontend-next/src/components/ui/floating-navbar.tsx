'use client';

import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function FloatingNavbar({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 24);
  });

  return (
    <motion.header
      initial={{ y: -12, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        scrolled ? 'pt-3' : 'pt-4',
        className
      )}
    >
      <div
        className={cn(
          'mx-auto flex items-center justify-between gap-8 transition-all duration-300',
          scrolled
            ? 'max-w-5xl rounded-2xl border border-border/90 bg-surface/90 px-5 py-2.5 shadow-[0_12px_36px_-16px_rgba(0,0,0,0.16)] backdrop-blur-md dark:bg-surface/85'
            : 'max-w-6xl rounded-xl border border-transparent bg-transparent px-4 py-3 sm:px-6 lg:px-8'
        )}
      >
        {children}
      </div>
    </motion.header>
  );
}
