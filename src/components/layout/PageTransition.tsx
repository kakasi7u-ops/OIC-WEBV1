'use client';

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_GALLERY } from '@/src/lib/motion';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';

const WIPE_DURATION_S = 0.5;
const WIPE_DURATION_MS = 540;

const emptySubscribe = () => () => {};

function getClipPathSupport(): boolean {
  if (typeof window === 'undefined' || typeof CSS === 'undefined') return true;
  try {
    return CSS.supports('clip-path', 'inset(0% 0% 0% 0%)');
  } catch {
    return false;
  }
}

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prefersReducedMotion = usePrefersReducedMotion();
  const canClipWipe = useSyncExternalStore(
    emptySubscribe,
    getClipPathSupport,
    () => true
  );
  const prevPathRef = useRef<string>(pathname);
  const [wipeState, setWipeState] = useState<{ key: number; active: boolean }>({
    key: 0,
    active: false,
  });

  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    if (prefersReducedMotion || !canClipWipe) return;

    let endTimer: number | null = null;
    const rafId = window.requestAnimationFrame(() => {
      setWipeState((prev) => ({ key: prev.key + 1, active: true }));
      endTimer = window.setTimeout(() => {
        setWipeState((prev) => ({ ...prev, active: false }));
      }, WIPE_DURATION_MS);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (endTimer !== null) {
        window.clearTimeout(endTimer);
      }
    };
  }, [pathname, prefersReducedMotion, canClipWipe]);

  if (!canClipWipe && !prefersReducedMotion) {
    return (
      <motion.div
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25, ease: EASE_GALLERY }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <>
      <motion.div
        key={pathname}
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0.9 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.28, ease: EASE_GALLERY }}
      >
        {children}
      </motion.div>

      <AnimatePresence>
        {wipeState.active && !prefersReducedMotion && (
          <div
            key={wipeState.key}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[45] overflow-hidden"
          >
            <motion.div
              initial={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
              animate={{ clipPath: 'inset(0% 0% 0% 100%)', opacity: 0.98 }}
              transition={{ duration: WIPE_DURATION_S, ease: EASE_GALLERY }}
              className="absolute inset-0 bg-paper will-change-transform"
            />

            <motion.div
              initial={{ x: '0vw', opacity: 1 }}
              animate={{ x: '100vw', opacity: 0.85 }}
              transition={{ duration: WIPE_DURATION_S, ease: EASE_GALLERY }}
              className="absolute inset-y-0 left-0 w-3 -ml-1.5 flex items-center justify-center will-change-transform"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 12 600"
                preserveAspectRatio="none"
                className="h-full w-3"
                fill="none"
              >
                <line
                  x1="1"
                  y1="0"
                  x2="1"
                  y2="600"
                  stroke="var(--color-hairline-strong)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1="11"
                  y1="0"
                  x2="11"
                  y2="600"
                  stroke="var(--color-hairline)"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
                {[48, 120, 192, 264, 336, 408, 480, 552].map((cy) => (
                  <polygon
                    key={cy}
                    points={`6,${cy - 4} 9,${cy} 6,${cy + 4} 3,${cy}`}
                    fill="var(--color-ochre)"
                    fillOpacity="0.85"
                  />
                ))}
              </svg>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
