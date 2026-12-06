'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { Category, CategorySlug } from '@/src/data/categories';
import type { Artwork } from '@/src/data/artworks';
import {
  formatDimensionsCm,
  getRepresentativeArtworkForCategory,
} from '@/src/lib/gallery';
import { EASE_GALLERY } from '@/src/lib/motion';
import { useFinePointer } from '@/src/lib/useFinePointer';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { ArtImage } from '@/src/components/art/ArtImage';
import { cn } from '@/lib/utils';

interface CategoriesSectionProps {
  categories: Category[];
  artworks: Artwork[];
}

export function CategoriesSection({
  categories,
  artworks,
}: CategoriesSectionProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);

  const [activeSlug, setActiveSlug] = useState<CategorySlug | null>(null);
  const finePointer = useFinePointer();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 220, damping: 26, mass: 0.5 });
  const smoothY = useSpring(pointerY, { stiffness: 220, damping: 26, mass: 0.5 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!finePointer || prefersReducedMotion || !listRef.current) return;
    const rect = listRef.current.getBoundingClientRect();
    const clampedX = Math.min(
      Math.max(e.clientX - rect.left + 32, rect.width * 0.52),
      rect.width - 270
    );
    const clampedY = Math.min(
      Math.max(e.clientY - rect.top - 110, 0),
      Math.max(0, rect.height - 260)
    );
    pointerX.set(clampedX);
    pointerY.set(clampedY);
  };

  const activeArtwork = activeSlug
    ? getRepresentativeArtworkForCategory(artworks, activeSlug)
    : undefined;

  return (
    <section
      aria-labelledby="stories-we-paint-heading"
      className="gallery-section border-t border-hairline"
    >
      <div className="gallery-container">
        <div className="mb-12 lg:mb-16 max-w-2xl">
          <p className="gallery-label text-ink-soft">Themes &amp; epics</p>
          <h2 id="stories-we-paint-heading" className="gallery-h2 mt-3 text-ink">
            Stories we paint
          </h2>
        </div>

        <div
          ref={listRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setActiveSlug(null)}
          className="relative"
        >
          <ul className="border-t border-hairline divide-y divide-hairline">
            {categories.map((cat) => {
              const isActive = activeSlug === cat.slug;
              return (
                <li key={cat.slug}>
                  <Link
                    href={`/artworks?category=${cat.slug}`}
                    onPointerEnter={() => setActiveSlug(cat.slug)}
                    onFocus={() => setActiveSlug(cat.slug)}
                    onBlur={() => setActiveSlug(null)}
                    className="group flex flex-col lg:flex-row lg:items-baseline justify-between gap-2 lg:gap-8 py-6 lg:py-8 min-h-[68px] transition-colors"
                  >
                    <div className="flex items-baseline gap-4 sm:gap-7">
                      <span className="text-xs font-medium tracking-[0.14em] text-ink-soft tabular-nums shrink-0">
                        {cat.index}
                      </span>
                      <span
                        className={cn(
                          'font-serif font-light text-[clamp(1.75rem,1.2rem+2.2vw,3.125rem)] leading-[1.08] tracking-[-0.015em] transition-colors duration-300',
                          isActive
                            ? 'text-vermilion'
                            : 'text-ink group-hover:text-vermilion'
                        )}
                      >
                        {cat.name}
                      </span>
                    </div>

                    <div className="flex items-center justify-between lg:justify-end gap-6 pl-8 sm:pl-12 lg:pl-0 lg:max-w-[38ch]">
                      <p className="text-sm text-ink-soft leading-snug lg:text-right">
                        {cat.summary}
                      </p>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-5 w-5 shrink-0 text-ink-soft group-hover:text-vermilion group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300"
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Desktop hover-follow preview mat (fine pointer only) */}
          <AnimatePresence>
            {finePointer && activeArtwork && (
              <motion.div
                aria-hidden="true"
                style={
                  prefersReducedMotion
                    ? undefined
                    : { x: smoothX, y: smoothY }
                }
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3, ease: EASE_GALLERY }}
                className={cn(
                  'hidden lg:block pointer-events-none absolute top-0 left-0 z-20 w-[256px] rounded-[2px] border border-hairline bg-paper p-2',
                  prefersReducedMotion && 'left-auto right-12 top-8'
                )}
              >
                <ArtImage
                  src={activeArtwork.images[0].src}
                  alt=""
                  w={activeArtwork.images[0].w}
                  h={activeArtwork.images[0].h}
                  seed={activeArtwork.slug}
                  dimensionsLabel={formatDimensionsCm(activeArtwork.dimensionsCm)}
                />
                <p className="mt-2 px-1 font-serif text-sm text-ink truncate">
                  {activeArtwork.title}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
