'use client';

import { motion, stagger, useAnimate } from 'framer-motion';
import { useEffect } from 'react';
import { cn } from '@/lib/utils';

export function TextGenerateEffect({
  words,
  className,
}: {
  words: string;
  className?: string;
}) {
  const [scope, animate] = useAnimate();
  const wordsArray = words.split(' ');

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      animate('span', { opacity: 1, filter: 'blur(0px)' }, { duration: 0.01 });
      return;
    }
    animate(
      'span',
      { opacity: 1, filter: 'blur(0px)' },
      { duration: 0.35, delay: stagger(0.05), ease: [0.16, 1, 0.3, 1] }
    );
  }, [animate, words]);

  return (
    <span ref={scope} className={cn('inline', className)}>
      {wordsArray.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          className="inline-block opacity-0 [filter:blur(4px)]"
        >
          {word}
          {idx < wordsArray.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </span>
  );
}
