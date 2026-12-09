'use client';

import Link from 'next/link';
import { useState, type KeyboardEvent, type RefObject } from 'react';
import { motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { copy } from '@/src/config/copy';
import { cn } from '@/lib/utils';

export const PRIMARY_NAV_ITEMS = [
  { label: copy.nav.items.artworks, href: '/artworks', hasPanel: true },
  { label: copy.nav.items.patachitra, href: '/patachitra', hasPanel: false },
  { label: copy.nav.items.about, href: '/about', hasPanel: false },
  { label: copy.nav.items.journal, href: '/journal', hasPanel: false },
  { label: copy.nav.items.contact, href: '/contact', hasPanel: false },
] as const;

interface NavLinksProps {
  pathname: string;
  artworksOpen: boolean;
  prefersReducedMotion: boolean;
  artworksTriggerRef: RefObject<HTMLButtonElement | null>;
  onArtworksToggle: () => void;
  onArtworksHoverEnter: () => void;
  onArtworksHoverLeave: () => void;
  onArtworksKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
  onOtherLinkEnter: () => void;
}

export function NavLinks({
  pathname,
  artworksOpen,
  prefersReducedMotion,
  artworksTriggerRef,
  onArtworksToggle,
  onArtworksHoverEnter,
  onArtworksHoverLeave,
  onArtworksKeyDown,
  onOtherLinkEnter,
}: NavLinksProps) {
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  const isRouteActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const activeLensHref = hoveredHref ?? (artworksOpen ? '/artworks' : null);

  const lensTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 320, damping: 30, mass: 0.75 };

  return (
    <nav
      aria-label={copy.nav.primaryAriaLabel}
      onMouseLeave={() => setHoveredHref(null)}
      className="flex items-center gap-1"
    >
      {PRIMARY_NAV_ITEMS.map((item) => {
        const active = isRouteActive(item.href);
        const highlighted = activeLensHref === item.href;

        if (item.hasPanel) {
          return (
            <div
              key={item.href}
              className="relative flex items-center"
              onMouseEnter={() => {
                setHoveredHref(item.href);
                onArtworksHoverEnter();
              }}
              onMouseLeave={onArtworksHoverLeave}
            >
              <button
                ref={artworksTriggerRef}
                type="button"
                aria-expanded={artworksOpen}
                aria-controls="artworks-capsule-panel"
                aria-haspopup="true"
                onClick={onArtworksToggle}
                onFocus={() => setHoveredHref(item.href)}
                onBlur={() => setHoveredHref(null)}
                onKeyDown={onArtworksKeyDown}
                className={cn(
                  'relative inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full text-[0.9375rem] font-normal whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion',
                  active || artworksOpen
                    ? 'text-ink'
                    : 'text-ink-soft hover:text-ink'
                )}
              >
                {highlighted && (
                  <motion.span
                    layoutId="capsule-nav-lens"
                    transition={lensTransition}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-paper-deep"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span>{item.label}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      'h-3.5 w-3.5 text-ink-soft transition-transform duration-300',
                      artworksOpen && 'rotate-180 text-vermilion'
                    )}
                  />
                </span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[4px] left-1/2 z-10 h-[5px] w-[5px] -translate-x-1/2 rotate-45 bg-vermilion"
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
            aria-current={active ? 'page' : undefined}
            onMouseEnter={() => {
              setHoveredHref(item.href);
              onOtherLinkEnter();
            }}
            onFocus={() => setHoveredHref(item.href)}
            onBlur={() => setHoveredHref(null)}
            className={cn(
              'relative inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-full text-[0.9375rem] font-normal whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion',
              active ? 'text-ink' : 'text-ink-soft hover:text-ink'
            )}
          >
            {highlighted && (
              <motion.span
                layoutId="capsule-nav-lens"
                transition={lensTransition}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-paper-deep"
              />
            )}
            <span className="relative z-10">{item.label}</span>
            {active && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[4px] left-1/2 z-10 h-[5px] w-[5px] -translate-x-1/2 rotate-45 bg-vermilion"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
