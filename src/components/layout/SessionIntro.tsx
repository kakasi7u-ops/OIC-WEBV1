'use client';

import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { siteConfig } from '@/src/config/site';
import { copy } from '@/src/config/copy';
import { EASE_GALLERY } from '@/src/lib/motion';

const SESSION_KEY = 'gallery-oci-intro-seen';
const INTRO_DURATION_MS = 1100;

/**
 * First-visit-per-session editorial intro (1.1s total).
 * - Content underneath is already rendered in the DOM (zero LCP penalty).
 * - Pata border draws around the viewport, wordmark fades in, then curtain reveals.
 * - Immediately skippable on click, tap, scroll or keypress.
 * - Disabled completely under prefers-reduced-motion and on subsequent visits/routes.
 */
export function SessionIntro() {
  const [visible, setVisible] = useState(false);

  const dismiss = useCallback(() => {
    setVisible(false);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reduced) return;

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(SESSION_KEY) === '1';
      if (!alreadySeen) {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      }
    } catch {
      return;
    }

    if (alreadySeen) return;

    let timer: number | null = null;
    const rafId = window.requestAnimationFrame(() => {
      setVisible(true);
      timer = window.setTimeout(() => {
        setVisible(false);
      }, INTRO_DURATION_MS);
    });

    const skip = () => {
      window.cancelAnimationFrame(rafId);
      if (timer !== null) {
        window.clearTimeout(timer);
      }
      setVisible(false);
    };

    window.addEventListener('wheel', skip, { passive: true, once: true });
    window.addEventListener('touchmove', skip, { passive: true, once: true });
    window.addEventListener('keydown', skip, { once: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (timer !== null) {
        window.clearTimeout(timer);
      }
      window.removeEventListener('wheel', skip);
      window.removeEventListener('touchmove', skip);
      window.removeEventListener('keydown', skip);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="presentation"
          aria-hidden="true"
          onClick={dismiss}
          initial={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
          animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
          exit={{
            clipPath: 'inset(0% 0% 100% 0%)',
            opacity: 0,
            transition: { duration: 0.36, ease: EASE_GALLERY },
          }}
          className="fixed inset-0 z-[70] bg-paper flex items-center justify-center select-none cursor-pointer will-change-transform"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 600"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-4 sm:inset-6 w-[calc(100%-2rem)] h-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] sm:h-[calc(100%-3rem)]"
            fill="none"
          >
            <motion.rect
              x="1"
              y="1"
              width="998"
              height="598"
              rx="2"
              stroke="var(--color-hairline-strong)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.62, ease: EASE_GALLERY }}
            />
            <motion.rect
              x="9"
              y="9"
              width="982"
              height="582"
              rx="1"
              stroke="var(--color-hairline)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.9 }}
              transition={{ duration: 0.56, delay: 0.1, ease: EASE_GALLERY }}
            />
          </svg>

          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 0.9, scale: 1 }}
            transition={{ duration: 0.35, delay: 0.32, ease: EASE_GALLERY }}
            className="pointer-events-none absolute top-[18px] left-[18px] sm:top-[26px] sm:left-[26px] h-1.5 w-1.5 rotate-45 bg-ochre"
          />
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 0.9, scale: 1 }}
            transition={{ duration: 0.35, delay: 0.36, ease: EASE_GALLERY }}
            className="pointer-events-none absolute top-[18px] right-[18px] sm:top-[26px] sm:right-[26px] h-1.5 w-1.5 rotate-45 bg-ochre"
          />
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 0.9, scale: 1 }}
            transition={{ duration: 0.35, delay: 0.4, ease: EASE_GALLERY }}
            className="pointer-events-none absolute bottom-[18px] left-[18px] sm:bottom-[26px] sm:left-[26px] h-1.5 w-1.5 rotate-45 bg-ochre"
          />
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 0.9, scale: 1 }}
            transition={{ duration: 0.35, delay: 0.44, ease: EASE_GALLERY }}
            className="pointer-events-none absolute bottom-[18px] right-[18px] sm:bottom-[26px] sm:right-[26px] h-1.5 w-1.5 rotate-45 bg-ochre"
          />

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16, ease: EASE_GALLERY }}
            className="text-center px-6"
          >
            <p className="font-serif text-[clamp(2rem,1.2rem+2.5vw,3.25rem)] font-light tracking-[-0.02em] text-ink leading-none">
              {siteConfig.name}
            </p>
            <p
              lang="or"
              className="mt-3 font-odia text-lg text-ink-soft leading-none"
            >
              {siteConfig.odiaScript}
            </p>
          </motion.div>

          <span className="pointer-events-none absolute bottom-8 right-8 sm:bottom-10 sm:right-10 gallery-label text-ink-soft">
            {copy.intro.skipHint}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
