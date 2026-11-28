'use client';

import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Building2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface MotionImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  parallax?: boolean;
  kenBurns?: boolean;
  brandGlaze?: boolean;
  brandAccentBar?: boolean;
  scrim?: boolean;
  captionTitle?: string;
  captionSubtitle?: string;
}

export function MotionImage({
  src,
  alt,
  className,
  imgClassName,
  parallax = false,
  kenBurns = false,
  brandGlaze = false,
  brandAccentBar = false,
  scrim = false,
  captionTitle,
  captionSubtitle,
}: MotionImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [errored, setErrored] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [-20, 20]);
  const scrollScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.07, 1.01, 1.07]);
  const motionActive = mounted && !reduced;

  return (
    <motion.div
      ref={containerRef}
      initial={false}
      whileInView={motionActive ? { opacity: 1 } : undefined}
      viewport={{ once: true, amount: 0.15 }}
      className={cn('group relative overflow-hidden bg-surface-muted', className)}
    >
      {errored ? (
        <div className="flex h-full min-h-[160px] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-cobalt/15 via-surface-muted to-brand-orange/20 p-6 text-center">
          <Building2 className="h-7 w-7 text-brand-orange" />
          <p className="text-xs font-semibold text-foreground">{captionTitle ?? alt}</p>
        </div>
      ) : (
        <motion.div
          style={
            motionActive && parallax
              ? { y: parallaxY, scale: scrollScale }
              : undefined
          }
          animate={
            motionActive && kenBurns
              ? {
                  scale: [1.02, 1.08, 1.02],
                  x: ['-1.2%', '1.2%', '-1.2%'],
                }
              : undefined
          }
          transition={
            motionActive && kenBurns
              ? { duration: 15, repeat: Infinity, ease: 'easeInOut' }
              : undefined
          }
          className={cn(
            'h-full w-full will-change-transform',
            parallax && !kenBurns && 'scale-[1.09]'
          )}
        >
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setErrored(true)}
            className={cn(
              'h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]',
              imgClassName
            )}
          />
        </motion.div>
      )}

      {/* Logo-inspired warm orange & cobalt light glaze */}
      {brandGlaze && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-brand-orange/20 via-transparent to-brand-cobalt/20 mix-blend-soft-light transition-opacity duration-500 group-hover:opacity-90"
        />
      )}

      {/* Animated light sheen sweep on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-[130%] -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[140%]"
      />

      {(scrim || captionTitle || captionSubtitle) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
        />
      )}

      {(captionTitle || captionSubtitle) && (
        <div className="pointer-events-none absolute inset-x-4 bottom-3.5 sm:inset-x-5 sm:bottom-4">
          {captionTitle && (
            <p className="font-sans text-sm font-semibold text-white">{captionTitle}</p>
          )}
          {captionSubtitle && (
            <p className="mt-0.5 text-xs text-white/85">{captionSubtitle}</p>
          )}
        </div>
      )}

      {brandAccentBar && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-brand-cobalt via-brand-orange to-brand-gold"
        />
      )}
    </motion.div>
  );
}
