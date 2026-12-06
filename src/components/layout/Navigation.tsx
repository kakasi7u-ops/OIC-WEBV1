'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { siteConfig } from '@/src/config/site';
import { categories, type CategorySlug } from '@/src/data/categories';
import { artworks } from '@/src/data/artworks';
import {
  buildWhatsAppUrl,
  formatDimensionsCm,
  getRepresentativeArtworkForCategory,
} from '@/src/lib/gallery';
import { EASE_GALLERY, STAGGER_TIGHT } from '@/src/lib/motion';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { ArtImage } from '@/src/components/art/ArtImage';
import { useScrollControl } from './SmoothScrollProvider';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { label: 'Artworks', href: '/artworks', hasMega: true },
  { label: 'Patachitra', href: '/patachitra', hasMega: false },
  { label: 'About', href: '/about', hasMega: false },
  { label: 'Journal', href: '/journal', hasMega: false },
  { label: 'Contact', href: '/contact', hasMega: false },
] as const;

function RollingLabel({ text }: { text: string }) {
  return (
    <span className="nav-roll-wrap">
      <span className="nav-roll-primary">{text}</span>
      <span aria-hidden="true" className="nav-roll-clone text-vermilion">
        {text}
      </span>
    </span>
  );
}

export function Navigation() {
  const pathname = usePathname();
  const prefersReducedMotion = usePrefersReducedMotion();
  const { lockScroll, unlockScroll } = useScrollControl();

  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [megaOpenPath, setMegaOpenPath] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategorySlug>(
    categories[0].slug
  );
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);

  const megaOpen = megaOpenPath === pathname;
  const mobileOpen = mobileOpenPath === pathname;

  const setMegaOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      setMegaOpenPath((prevPath) => {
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
  const megaPanelRef = useRef<HTMLDivElement>(null);
  const megaLinksRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const mobileOverlayRef = useRef<HTMLDivElement>(null);
  const prevMobileOpenRef = useRef(false);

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

  // Scroll state: transparent over hero -> translucent paper after 24px, hide on scroll down, show on scroll up
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      if (megaOpen || mobileOpen) {
        setHidden(false);
        lastScrollYRef.current = y;
        return;
      }

      const delta = y - lastScrollYRef.current;
      if (y <= 64) {
        setHidden(false);
      } else if (delta > 6 && y > 110) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }
      lastScrollYRef.current = y;
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [megaOpen, mobileOpen]);

  // Clear hover timers on route change (open state auto-closes via pathname comparison)
  useEffect(() => {
    clearHoverTimers();
  }, [pathname, clearHoverTimers]);

  // Lock scroll & manage focus for mobile menu
  useEffect(() => {
    if (mobileOpen) {
      lockScroll();
      prevMobileOpenRef.current = true;
      // Focus first link inside mobile drawer on open
      const timer = window.setTimeout(() => {
        const firstLink = mobileOverlayRef.current?.querySelector<HTMLElement>(
          'a, button'
        );
        firstLink?.focus();
      }, 60);
      return () => {
        window.clearTimeout(timer);
        unlockScroll();
      };
    }

    if (prevMobileOpenRef.current) {
      prevMobileOpenRef.current = false;
      mobileToggleRef.current?.focus();
    }
    return undefined;
  }, [mobileOpen, lockScroll, unlockScroll]);

  // Global Escape & focus trap handling
  useEffect(() => {
    if (!megaOpen && !mobileOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileOpen) {
          e.preventDefault();
          setMobileOpen(false);
        } else if (megaOpen) {
          e.preventDefault();
          setMegaOpen(false);
          artworksTriggerRef.current?.focus();
        }
        return;
      }

      if (e.key === 'Tab' && mobileOpen && mobileOverlayRef.current) {
        const focusable = Array.from(
          mobileOverlayRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled])'
          )
        );
        const toggleBtn = mobileToggleRef.current;
        const trapList = toggleBtn ? [toggleBtn, ...focusable] : focusable;
        if (trapList.length === 0) return;

        const first = trapList[0];
        const last = trapList[trapList.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (!megaOpen) return;
      const target = e.target as Node;
      if (
        megaPanelRef.current?.contains(target) ||
        artworksTriggerRef.current?.contains(target)
      ) {
        return;
      }
      setMegaOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handlePointerDown);
    };
  }, [megaOpen, mobileOpen, setMegaOpen, setMobileOpen]);

  // Cleanup hover timers on unmount
  useEffect(() => clearHoverTimers, [clearHoverTimers]);

  const scheduleMegaOpen = () => {
    clearHoverTimers();
    hoverOpenTimerRef.current = window.setTimeout(() => {
      setMegaOpen(true);
    }, 120);
  };

  const scheduleMegaClose = () => {
    clearHoverTimers();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setMegaOpen(false);
    }, 150);
  };

  const handleArtworksTriggerKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setMegaOpen(true);
      window.setTimeout(() => {
        megaLinksRef.current[0]?.focus();
      }, 40);
    }
  };

  const handleMegaCategoryKeyDown = (
    e: React.KeyboardEvent<HTMLAnchorElement>,
    idx: number
  ) => {
    const total = categories.length + 1; // 6 categories + "All artworks"
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      megaLinksRef.current[(idx + 1) % total]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (idx === 0) {
        artworksTriggerRef.current?.focus();
      } else {
        megaLinksRef.current[(idx - 1 + total) % total]?.focus();
      }
    }
  };

  const previewArtwork =
    getRepresentativeArtworkForCategory(artworks, activeCategory) ??
    artworks[0];
  const previewImg = previewArtwork.images[0];
  const whatsappHref = buildWhatsAppUrl(
    siteConfig.whatsapp,
    `Hi ${siteConfig.name}, I would like to enquire about your Patachitra collection.`
  );

  const isRouteActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:rounded-[2px] focus:bg-ink focus:px-4 focus:py-2.5 focus:text-sm focus:text-paper"
      >
        Skip to main content
      </a>

      <header
        className={cn(
          'fixed top-0 inset-x-0 z-40 transition-[transform,background-color,border-color] duration-300',
          hidden && !mobileOpen && !megaOpen
            ? '-translate-y-full'
            : 'translate-y-0',
          scrolled || megaOpen || mobileOpen
            ? 'bg-paper/90 backdrop-blur-md border-b border-hairline'
            : 'bg-transparent border-b border-transparent'
        )}
      >
        <div
          className={cn(
            'gallery-container flex items-center justify-between gap-8 transition-[height] duration-300',
            'h-16',
            scrolled ? 'lg:h-16' : 'lg:h-[88px]'
          )}
        >
          {/* Zone 1: Single-line Wordmark */}
          <Link
            href="/"
            className="font-serif text-[1.25rem] lg:text-[1.375rem] font-normal tracking-[0.06em] text-ink whitespace-nowrap shrink-0 hover:text-vermilion transition-colors duration-300"
          >
            {siteConfig.name}
          </Link>

          {/* Zone 2 & 3 Desktop (>= 1024px) */}
          <div className="hidden lg:flex items-center gap-8">
            <nav aria-label="Primary navigation" className="flex items-center gap-7">
              {NAV_LINKS.map((item) => {
                const active = isRouteActive(item.href);

                if (item.hasMega) {
                  return (
                    <div
                      key={item.href}
                      className="relative flex items-center"
                      onMouseEnter={scheduleMegaOpen}
                      onMouseLeave={scheduleMegaClose}
                    >
                      <button
                        ref={artworksTriggerRef}
                        type="button"
                        aria-expanded={megaOpen}
                        aria-controls="artworks-mega-panel"
                        aria-haspopup="true"
                        onClick={() => setMegaOpen((prev) => !prev)}
                        onKeyDown={handleArtworksTriggerKeyDown}
                        className={cn(
                          'group/roll relative inline-flex items-center gap-1.5 py-2 text-[0.9375rem] font-normal whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-300',
                          active || megaOpen ? 'text-ink' : 'text-ink-soft hover:text-ink'
                        )}
                      >
                        <RollingLabel text={item.label} />
                        <ChevronDown
                          aria-hidden="true"
                          className={cn(
                            'h-3.5 w-3.5 text-ink-soft transition-transform duration-300',
                            megaOpen && 'rotate-180 text-vermilion'
                          )}
                        />
                        {active && (
                          <motion.span
                            layoutId="nav-active-underline"
                            transition={{ duration: 0.4, ease: EASE_GALLERY }}
                            className="absolute inset-x-0 bottom-0 h-px bg-vermilion"
                          />
                        )}
                      </button>
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onMouseEnter={() => {
                      clearHoverTimers();
                      setMegaOpen(false);
                    }}
                    className={cn(
                      'group/roll relative inline-flex items-center py-2 text-[0.9375rem] font-normal whitespace-nowrap shrink-0 transition-colors duration-300',
                      active ? 'text-ink' : 'text-ink-soft hover:text-ink'
                    )}
                  >
                    <RollingLabel text={item.label} />
                    {active && (
                      <motion.span
                        layoutId="nav-active-underline"
                        transition={{ duration: 0.4, ease: EASE_GALLERY }}
                        className="absolute inset-x-0 bottom-0 h-px bg-vermilion"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center min-h-[40px] px-5 py-2 rounded-[2px] bg-vermilion text-paper text-sm font-medium tracking-[0.03em] whitespace-nowrap shrink-0 hover:bg-ink transition-colors duration-300"
            >
              Enquire
            </Link>
          </div>

          {/* Mobile/Tablet < 1024px text toggle */}
          <button
            ref={mobileToggleRef}
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center min-h-[44px] min-w-[64px] px-2 text-sm font-medium uppercase tracking-[0.14em] text-ink hover:text-vermilion transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        {/* Desktop Artworks Mega-Panel */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              ref={megaPanelRef}
              id="artworks-mega-panel"
              role="region"
              aria-label="Artwork themes"
              onMouseEnter={clearHoverTimers}
              onMouseLeave={scheduleMegaClose}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }
              }
              transition={{ duration: 0.45, ease: EASE_GALLERY }}
              className="hidden lg:block absolute top-full inset-x-0 bg-paper border-b border-hairline"
            >
              <div className="gallery-container py-10 grid grid-cols-12 gap-10 items-start">
                {/* Left: 6 numbered categories */}
                <div className="col-span-7 flex flex-col">
                  <div className="mb-4 flex items-center justify-between border-b border-hairline pb-3">
                    <span className="gallery-label text-ink-soft">
                      Themes in Patachitra
                    </span>
                    <Link
                      ref={(el) => {
                        megaLinksRef.current[categories.length] = el;
                      }}
                      href="/artworks"
                      onClick={() => setMegaOpen(false)}
                      onKeyDown={(e) =>
                        handleMegaCategoryKeyDown(e, categories.length)
                      }
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-vermilion hover:text-ink transition-colors"
                    >
                      All artworks
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>

                  <ul className="divide-y divide-hairline/70">
                    {categories.map((cat, idx) => {
                      const isSelected = activeCategory === cat.slug;
                      return (
                        <li key={cat.slug}>
                          <Link
                            ref={(el) => {
                              megaLinksRef.current[idx] = el;
                            }}
                            href={`/artworks?category=${cat.slug}`}
                            onMouseEnter={() => setActiveCategory(cat.slug)}
                            onFocus={() => setActiveCategory(cat.slug)}
                            onClick={() => setMegaOpen(false)}
                            onKeyDown={(e) => handleMegaCategoryKeyDown(e, idx)}
                            className="group flex items-baseline justify-between gap-6 py-3.5 transition-colors"
                          >
                            <div className="flex items-baseline gap-5">
                              <span className="text-xs font-medium tracking-[0.14em] text-ink-soft tabular-nums">
                                {cat.index}
                              </span>
                              <span
                                className={cn(
                                  'font-serif text-2xl font-light transition-colors duration-300',
                                  isSelected
                                    ? 'text-vermilion'
                                    : 'text-ink group-hover:text-vermilion'
                                )}
                              >
                                {cat.name}
                              </span>
                            </div>
                            <ArrowUpRight
                              aria-hidden="true"
                              className={cn(
                                'h-4 w-4 shrink-0 transition-transform duration-300',
                                isSelected
                                  ? 'text-vermilion translate-x-0.5 -translate-y-0.5'
                                  : 'text-ink-soft/60 group-hover:text-vermilion'
                              )}
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Right: Featured artwork on mat */}
                <div className="col-span-5 pl-4 border-l border-hairline">
                  <span className="gallery-label text-ink-soft block mb-4">
                    Featured from theme
                  </span>
                  <Link
                    href={`/artworks/${previewArtwork.slug}`}
                    onClick={() => setMegaOpen(false)}
                    className="group block"
                  >
                    <div className="border border-hairline p-2 bg-paper max-w-[270px]">
                      <ArtImage
                        src={previewImg.src}
                        alt={previewImg.alt}
                        w={previewImg.w}
                        h={previewImg.h}
                        seed={previewArtwork.slug}
                        dimensionsLabel={formatDimensionsCm(
                          previewArtwork.dimensionsCm
                        )}
                      />
                    </div>
                    <div className="mt-3.5 flex items-baseline justify-between gap-4">
                      <p className="font-serif text-lg text-ink group-hover:text-vermilion transition-colors">
                        {previewArtwork.title}
                      </p>
                      <span className="text-xs text-ink-soft tabular-nums shrink-0">
                        {formatDimensionsCm(previewArtwork.dimensionsCm)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {previewArtwork.medium}
                    </p>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Full-Screen Paper Overlay (< 1024px) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            ref={mobileOverlayRef}
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE_GALLERY }}
            className="lg:hidden fixed inset-0 z-30 h-svh bg-paper flex flex-col justify-between overflow-y-auto pt-[calc(80px+env(safe-area-inset-top))] pb-[calc(28px+env(safe-area-inset-bottom))]"
          >
            <nav
              aria-label="Mobile navigation"
              className="gallery-container flex-1 flex flex-col justify-center"
            >
              <ul className="divide-y divide-hairline">
                {NAV_LINKS.map((item, idx) => {
                  const active = isRouteActive(item.href);
                  return (
                    <li key={item.href} className="overflow-hidden">
                      <motion.div
                        initial={
                          prefersReducedMotion ? { opacity: 0 } : { y: '100%' }
                        }
                        animate={
                          prefersReducedMotion ? { opacity: 1 } : { y: '0%' }
                        }
                        transition={{
                          duration: 0.55,
                          delay: prefersReducedMotion ? 0 : idx * STAGGER_TIGHT,
                          ease: EASE_GALLERY,
                        }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={cn(
                            'flex items-baseline justify-between gap-4 py-3.5 min-h-[56px] transition-colors',
                            active ? 'text-vermilion' : 'text-ink hover:text-vermilion'
                          )}
                        >
                          <span className="font-serif font-light text-[clamp(2.25rem,8vw,3.5rem)] leading-[1.08] tracking-[-0.02em]">
                            {item.label}
                          </span>
                          <span className="text-xs font-medium tracking-[0.14em] text-ink-soft tabular-nums">
                            0{idx + 1}
                          </span>
                        </Link>
                      </motion.div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-7">
                <Link
                  href="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-full items-center justify-center min-h-[48px] px-6 py-3 rounded-[2px] bg-vermilion text-paper text-sm font-medium tracking-[0.04em] hover:bg-ink transition-colors"
                >
                  Enquire about an artwork
                </Link>
              </div>
            </nav>

            {/* Bottom contact row + WhatsApp (only renders non-null fields) */}
            <div className="gallery-container mt-8 pt-5 border-t border-hairline flex flex-wrap items-center justify-between gap-4 text-sm text-ink-soft">
              <span>{siteConfig.city}</span>
              <div className="flex flex-wrap items-center gap-5">
                {siteConfig.phone && (
                  <a
                    href={`tel:${siteConfig.phone}`}
                    className="min-h-[44px] inline-flex items-center text-ink hover:text-vermilion"
                  >
                    {siteConfig.phone}
                  </a>
                )}
                {siteConfig.email && (
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="min-h-[44px] inline-flex items-center text-ink hover:text-vermilion"
                  >
                    {siteConfig.email}
                  </a>
                )}
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center gap-1 text-vermilion font-medium"
                  >
                    WhatsApp
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
