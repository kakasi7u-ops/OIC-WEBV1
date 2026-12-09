'use client';

import Link from 'next/link';
import { useState, type KeyboardEvent, type MutableRefObject, type RefObject } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { categories, type CategorySlug } from '@/src/data/categories';
import { artworks } from '@/src/data/artworks';
import {
  formatDimensionsCm,
  getRepresentativeArtworkForCategory,
} from '@/src/lib/gallery';
import { EASE_GALLERY } from '@/src/lib/motion';
import { copy } from '@/src/config/copy';
import { ArtImage } from '@/src/components/art/ArtImage';
import { cn } from '@/lib/utils';

interface ArtworksPanelProps {
  open: boolean;
  compressed: boolean;
  prefersReducedMotion: boolean;
  panelRef: RefObject<HTMLDivElement | null>;
  linksRef: MutableRefObject<(HTMLAnchorElement | null)[]>;
  artworksTriggerRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export function ArtworksPanel({
  open,
  compressed,
  prefersReducedMotion,
  panelRef,
  linksRef,
  artworksTriggerRef,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: ArtworksPanelProps) {
  const [activeCategory, setActiveCategory] = useState<CategorySlug>(
    categories[0].slug
  );

  const previewArtwork =
    getRepresentativeArtworkForCategory(artworks, activeCategory) ??
    artworks[0];
  const previewImg = previewArtwork.images[0];

  const handleCategoryKeyDown = (
    e: KeyboardEvent<HTMLAnchorElement>,
    idx: number
  ) => {
    const total = categories.length + 1; // 6 categories + "All artworks"
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      linksRef.current[(idx + 1) % total]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (idx === 0) {
        artworksTriggerRef.current?.focus();
      } else {
        linksRef.current[(idx - 1 + total) % total]?.focus();
      }
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          id="artworks-capsule-panel"
          role="region"
          aria-label={copy.nav.themesRegionAriaLabel}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          initial={
            prefersReducedMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  height: 0,
                  clipPath: 'inset(0% 0% 100% 0% round 28px)',
                }
          }
          animate={
            prefersReducedMotion
              ? { opacity: 1 }
              : {
                  opacity: 1,
                  height: 'auto',
                  clipPath: 'inset(0% 0% 0% 0% round 28px)',
                }
          }
          exit={
            prefersReducedMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  height: 0,
                  clipPath: 'inset(0% 0% 100% 0% round 28px)',
                }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.45, ease: EASE_GALLERY }
          }
          className={cn(
            'pointer-events-auto relative mt-2 overflow-hidden rounded-[28px] border border-hairline capsule-surface will-change-[clip-path,height,opacity] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
            compressed
              ? 'w-[min(960px,calc(100vw-48px))]'
              : 'w-[min(1120px,calc(100vw-48px))]'
          )}
        >
          {/* Inner inset-3px hairline frame matching the capsule double-hairline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[3px] rounded-[25px] border border-hairline"
          />

          <div className="relative z-10 grid grid-cols-12 gap-8 px-8 py-8 items-start">
            {/* Left: 6 numbered themes (01–06) */}
            <div className="col-span-7 flex flex-col">
              <div className="mb-3 flex items-center justify-between border-b border-hairline pb-3">
                <span className="gallery-label text-ink-soft">
                  {copy.nav.themesHeading}
                </span>
                <Link
                  ref={(el) => {
                    linksRef.current[categories.length] = el;
                  }}
                  href="/artworks"
                  onClick={onClose}
                  onKeyDown={(e) => handleCategoryKeyDown(e, categories.length)}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-2 text-sm font-medium text-vermilion hover:text-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                >
                  {copy.common.allArtworks}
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
                          linksRef.current[idx] = el;
                        }}
                        href={`/artworks?category=${cat.slug}`}
                        onMouseEnter={() => setActiveCategory(cat.slug)}
                        onFocus={() => setActiveCategory(cat.slug)}
                        onClick={onClose}
                        onKeyDown={(e) => handleCategoryKeyDown(e, idx)}
                        className="group flex items-baseline justify-between gap-6 py-3 min-h-[44px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                      >
                        <div className="flex items-baseline gap-5">
                          <span className="text-xs font-medium tracking-[0.14em] text-ink-soft tabular-nums">
                            {cat.index}
                          </span>
                          <span
                            className={cn(
                              'font-serif text-[1.375rem] font-light transition-colors duration-300',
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

            {/* Right: Featured artwork on mat with caption */}
            <div className="col-span-5 pl-6 border-l border-hairline">
              <span className="gallery-label text-ink-soft block mb-4">
                {copy.nav.featuredFromTheme}
              </span>
              <Link
                href={`/artworks/${previewArtwork.slug}`}
                onClick={onClose}
                className="group block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
              >
                <div className="border border-hairline p-2 bg-paper max-w-[240px]">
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
                <div className="mt-3 flex items-baseline justify-between gap-4">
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
  );
}
