'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { siteConfig } from '@/src/config/site';
import { copy } from '@/src/config/copy';
import { EASE_GALLERY } from '@/src/lib/motion';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { useShortlist } from '@/src/components/shortlist/ShortlistProvider';
import { NavLinks } from './NavLinks';
import { ArtworksPanel } from './ArtworksPanel';
import { MobileSheet } from './MobileSheet';
import { CapsuleReadingProgress } from './CapsuleReadingProgress';
import { cn } from '@/lib/utils';

/**
 * Floating gallery capsule navigation for desktop (`>= 1024px`) paired with
 * the in-place morphing `MobileSheet` below `1024px`.
 */
export function Nav() {
  const pathname = usePathname();
  const prefersReducedMotion = usePrefersReducedMotion();
  const { count: shortlistCount, openSheet: openShortlist } = useShortlist();

  const [compressed, setCompressed] = useState(false);
  const [scrollHidden, setScrollHidden] = useState(false);
  const [hasFocusWithin, setHasFocusWithin] = useState(false);

  // Store open state bound to pathname so route changes close automatically
  const [artworksOpenPath, setArtworksOpenPath] = useState<string | null>(null);
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);

  const artworksOpen = artworksOpenPath === pathname;
  const mobileOpen = mobileOpenPath === pathname;

  const setArtworksOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      setArtworksOpenPath((prevPath) => {
        const current = prevPath === pathname;
        const resolved = typeof next === 'function' ? next(current) : next;
        return resolved ? pathname : null;
      });
    },
    [pathname]
  );

  const setMobileOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      setMobileOpenPath((prevPath) => {
        const current = prevPath === pathname;
        const resolved = typeof next === 'function' ? next(current) : next;
        return resolved ? pathname : null;
      });
    },
    [pathname]
  );

  const lastScrollYRef = useRef(0);
  const hoverOpenTimerRef = useRef<number | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);
  const artworksTriggerRef = useRef<HTMLButtonElement>(null);
  const artworksPanelRef = useRef<HTMLDivElement>(null);
  const artworksLinksRef = useRef<(HTMLAnchorElement | null)[]>([]);

  const clearHoverTimers = useCallback(() => {
    if (hoverOpenTimerRef.current !== null) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  }, []);

  // Scroll behavior: compress after 24px, slide out on scroll down, return on scroll up
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onScroll = () => {
      const y = window.scrollY;
      setCompressed(y > 24);

      if (artworksOpen || mobileOpen || hasFocusWithin) {
        setScrollHidden(false);
        lastScrollYRef.current = y;
        return;
      }

      const delta = y - lastScrollYRef.current;
      if (y <= 72) {
        setScrollHidden(false);
      } else if (delta > 6 && y > 120) {
        setScrollHidden(true);
      } else if (delta < -6) {
        setScrollHidden(false);
      }
      lastScrollYRef.current = y;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [artworksOpen, mobileOpen, hasFocusWithin]);

  // Clear hover timers on route change and unmount
  useEffect(() => {
    clearHoverTimers();
  }, [pathname, clearHoverTimers]);

  useEffect(() => clearHoverTimers, [clearHoverTimers]);

  // Close ArtworksPanel on Escape or outside pointer press
  useEffect(() => {
    if (!artworksOpen) return;

    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setArtworksOpen(false);
        artworksTriggerRef.current?.focus();
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        artworksPanelRef.current?.contains(target) ||
        artworksTriggerRef.current?.contains(target)
      ) {
        return;
      }
      setArtworksOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handlePointerDown);
    };
  }, [artworksOpen, setArtworksOpen]);

  const schedulePanelOpen = useCallback(() => {
    clearHoverTimers();
    hoverOpenTimerRef.current = window.setTimeout(() => {
      setArtworksOpen(true);
    }, 120);
  }, [clearHoverTimers, setArtworksOpen]);

  const schedulePanelClose = useCallback(() => {
    clearHoverTimers();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setArtworksOpen(false);
    }, 150);
  }, [clearHoverTimers, setArtworksOpen]);

  const handleArtworksTriggerKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>
  ) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setArtworksOpen(true);
      window.setTimeout(() => {
        artworksLinksRef.current[0]?.focus();
      }, 40);
    } else if (e.key === 'Escape' && artworksOpen) {
      e.preventDefault();
      setArtworksOpen(false);
    }
  };

  const handleFocusIn = () => {
    setHasFocusWithin(true);
    setScrollHidden(false);
  };

  const handleFocusOut = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setHasFocusWithin(false);
    }
  };

  // Never hide while panel open, mobile menu open, or any nav control has focus
  const isHidden =
    scrollHidden && !artworksOpen && !mobileOpen && !hasFocusWithin;

  const capsuleTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.5, ease: EASE_GALLERY };

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-sm focus:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
      >
        {copy.common.skipToMain}
      </a>

      {/* Desktop Floating Capsule Navigation (>= 1024px) */}
      <header
        onFocus={handleFocusIn}
        onBlur={handleFocusOut}
        className={cn(
          'hidden lg:flex fixed inset-x-0 top-[calc(16px+env(safe-area-inset-top))] z-50 flex-col items-center pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          isHidden ? '-translate-y-[145%]' : 'translate-y-0',
          prefersReducedMotion && 'transition-none'
        )}
      >
        <motion.div
          layout={!prefersReducedMotion}
          transition={capsuleTransition}
          className={cn(
            'pointer-events-auto relative rounded-full border border-hairline capsule-surface will-change-[transform,width,height]',
            compressed
              ? 'w-[min(960px,calc(100vw-48px))] h-[56px]'
              : 'w-[min(1120px,calc(100vw-48px))] h-[68px]'
          )}
        >
          {/* Inner double-hairline frame inset 3px + single top-centered ochre diamond */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[3px] rounded-full border border-hairline"
          />
          <CapsuleReadingProgress
            active={
              pathname.startsWith('/journal/') && pathname !== '/journal'
            }
            prefersReducedMotion={prefersReducedMotion}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[3px] left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 h-[5px] w-[5px] rotate-45 bg-ochre"
          />

          {/* Three balanced zones: Wordmark left, Links centered, Concentric Enquire capsule right */}
          <div
            className={cn(
              'relative z-10 grid h-full grid-cols-[1fr_auto_1fr] items-center gap-4',
              compressed ? 'pl-6 pr-[6px]' : 'pl-7 pr-[10px]'
            )}
          >
            <motion.div
              layout="position"
              transition={capsuleTransition}
              className="justify-self-start"
            >
              <Link
                href="/"
                className="inline-flex items-center min-h-[40px] px-1 rounded-full font-serif text-[1.25rem] font-normal tracking-[0.06em] text-ink whitespace-nowrap hover:text-vermilion transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
              >
                {siteConfig.name}
              </Link>
            </motion.div>

            <motion.div
              layout="position"
              transition={capsuleTransition}
              className="justify-self-center"
            >
              <NavLinks
                pathname={pathname}
                artworksOpen={artworksOpen}
                prefersReducedMotion={prefersReducedMotion}
                artworksTriggerRef={artworksTriggerRef}
                onArtworksToggle={() => {
                  clearHoverTimers();
                  setArtworksOpen((prev) => !prev);
                }}
                onArtworksHoverEnter={schedulePanelOpen}
                onArtworksHoverLeave={schedulePanelClose}
                onArtworksKeyDown={handleArtworksTriggerKeyDown}
                onOtherLinkEnter={() => {
                  clearHoverTimers();
                  setArtworksOpen(false);
                }}
              />
            </motion.div>

            <motion.div
              layout="position"
              transition={capsuleTransition}
              className="justify-self-end flex items-center gap-2"
            >
              {shortlistCount > 0 && (
                <button
                  type="button"
                  onClick={openShortlist}
                  aria-label={copy.nav.shortlistBadgeAriaLabel(shortlistCount)}
                  className={cn(
                    'inline-flex items-center justify-center gap-1.5 rounded-full border border-hairline bg-paper-deep/90 text-ink text-xs font-medium tabular-nums hover:border-vermilion hover:text-vermilion transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion',
                    compressed ? 'h-[44px] px-3.5' : 'h-[48px] px-4'
                  )}
                >
                  <Heart
                    className="h-3.5 w-3.5 fill-vermilion text-vermilion"
                    aria-hidden="true"
                  />
                  <span>{shortlistCount}</span>
                </button>
              )}

              <Link
                href="/contact"
                className={cn(
                  'inline-flex items-center justify-center rounded-full bg-vermilion text-paper text-sm font-medium tracking-[0.03em] whitespace-nowrap hover:bg-ink transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion',
                  compressed ? 'h-[44px] px-5' : 'h-[48px] px-6'
                )}
              >
                {copy.nav.enquire}
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Capsule extension Artworks panel (8px below capsule) */}
        <ArtworksPanel
          open={artworksOpen}
          compressed={compressed}
          prefersReducedMotion={prefersReducedMotion}
          panelRef={artworksPanelRef}
          linksRef={artworksLinksRef}
          artworksTriggerRef={artworksTriggerRef}
          onClose={() => setArtworksOpen(false)}
          onMouseEnter={clearHoverTimers}
          onMouseLeave={schedulePanelClose}
        />
      </header>

      {/* Mobile / Tablet Floating Capsule + In-Place Morphing Sheet (< 1024px) */}
      <MobileSheet
        open={mobileOpen}
        hidden={isHidden}
        pathname={pathname}
        prefersReducedMotion={prefersReducedMotion}
        onToggle={() => setMobileOpen((prev) => !prev)}
        onClose={() => setMobileOpen(false)}
        onFocusCapture={handleFocusIn}
        onBlurCapture={handleFocusOut}
      />
    </>
  );
}
