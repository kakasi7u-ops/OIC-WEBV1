'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import { MotionConfig } from 'motion/react';
import Lenis from 'lenis';

interface ScrollControlContextValue {
  lockScroll: () => void;
  unlockScroll: () => void;
  scrollToElement: (id: string, offset?: number) => void;
}

const ScrollControlContext = createContext<ScrollControlContextValue>({
  lockScroll: () => {},
  unlockScroll: () => {},
  scrollToElement: () => {},
});

export function useScrollControl(): ScrollControlContextValue {
  return useContext(ScrollControlContext);
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const lockCountRef = useRef(0);
  const isPopNavigationRef = useRef(false);
  const prevPathnameRef = useRef<string>(pathname);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handlePopState = () => {
      isPopNavigationRef.current = true;
    };
    window.addEventListener('popstate', handlePopState);

    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    let rafId = 0;

    const startLenis = () => {
      if (reducedMotionQuery.matches || lenisRef.current) return;
      const lenis = new Lenis({
        duration: 1.05,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        smoothWheel: true,
        syncTouch: false,
      });
      lenisRef.current = lenis;

      const raf = (time: number) => {
        lenis.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    };

    const stopLenisInstance = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };

    startLenis();

    const handleMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        stopLenisInstance();
      } else {
        startLenis();
      }
    };

    reducedMotionQuery.addEventListener('change', handleMotionChange);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      reducedMotionQuery.removeEventListener('change', handleMotionChange);
      stopLenisInstance();
      document.body.style.overflow = '';
    };
  }, []);

  // Scroll to top on forward route change; preserve scroll position on back/forward
  useEffect(() => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;

    if (isPopNavigationRef.current) {
      isPopNavigationRef.current = false;
      return;
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname]);

  const lockScroll = useCallback(() => {
    lockCountRef.current += 1;
    if (lockCountRef.current === 1) {
      lenisRef.current?.stop();
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'hidden';
      }
    }
  }, []);

  const unlockScroll = useCallback(() => {
    lockCountRef.current = Math.max(0, lockCountRef.current - 1);
    if (lockCountRef.current === 0) {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
      }
      lenisRef.current?.start();
    }
  }, []);

  const scrollToElement = useCallback((id: string, offset = -96) => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const target = document.getElementById(id);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset });
    } else {
      const top =
        target.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: 'auto',
      });
    }
  }, []);

  const value = useMemo(
    () => ({ lockScroll, unlockScroll, scrollToElement }),
    [lockScroll, unlockScroll, scrollToElement]
  );

  return (
    <MotionConfig reducedMotion="user">
      <ScrollControlContext.Provider value={value}>
        {children}
      </ScrollControlContext.Provider>
    </MotionConfig>
  );
}
