'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { artworks, type Artwork } from '@/src/data/artworks';
import { copy } from '@/src/config/copy';
import { formatDimensionsCm, formatPrice } from '@/src/lib/gallery';
import { EASE_GALLERY, VIEWPORT_ONCE } from '@/src/lib/motion';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { CursorZone } from '@/src/components/ui/CursorLabel';
import { ShortlistButton } from '@/src/components/shortlist/ShortlistButton';
import { ArtImage } from './ArtImage';
import { PataBorder } from './PataBorder';
import { cn } from '@/lib/utils';

interface ArtworkCardProps {
  artwork: Artwork;
  className?: string;
  priority?: boolean;
  index?: number;
}

/**
 * Wall-hung Patachitra catalogue card with accession number, archival mat framing,
 * museum caption plate, and an accessible sibling shortlist toggle.
 */
export function ArtworkCard({
  artwork,
  className,
  priority = false,
  index = 0,
}: ArtworkCardProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  const primaryImage = artwork.images[0];
  const dimensions = formatDimensionsCm(artwork.dimensionsCm);
  const priceText = formatPrice(artwork.price);
  const catalogIndex = artworks.findIndex((a) => a.slug === artwork.slug);
  const accessionNo =
    catalogIndex >= 0 ? copy.common.accessionNumber(catalogIndex) : null;

  return (
    <motion.article
      initial={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 0, clipPath: 'inset(6% 0% 0% 0%)' }
      }
      whileInView={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
      }
      viewport={VIEWPORT_ONCE}
      transition={{
        duration: 0.7,
        delay: Math.min(index * 0.055, 0.22),
        ease: EASE_GALLERY,
      }}
      className={cn('group relative flex flex-col', className)}
    >
      {/* Shortlist toggle sits outside <Link> so interactive HTML stays valid */}
      <div className="absolute top-3.5 right-3.5 z-20">
        <ShortlistButton
          slug={artwork.slug}
          title={artwork.title}
          variant="card"
        />
      </div>

      <Link
        href={`/artworks/${artwork.slug}`}
        className="block focus-visible:outline-none"
        aria-label={copy.catalog.cardAriaLabel(
          artwork.title,
          dimensions,
          priceText
        )}
      >
        {/* Wall-hung gallery mat with soft contact shadow */}
        <PataBorder
          variant="frame"
          interactive
          className="bg-paper wall-hang-shadow"
        >
          <CursorZone
            label={copy.common.view}
            className="overflow-hidden bg-paper-deep"
          >
            <ArtImage
              src={primaryImage.src}
              alt={primaryImage.alt}
              w={primaryImage.w}
              h={primaryImage.h}
              seed={artwork.slug}
              dimensionsLabel={dimensions}
              priority={priority}
            />
          </CursorZone>
        </PataBorder>

        {/* Museum caption plate */}
        <div className="mt-4 pt-3 border-t border-hairline flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2">
            {accessionNo && (
              <span className="gallery-label text-ink-soft tabular-nums">
                {accessionNo}
              </span>
            )}
            <span className="text-[11px] sm:text-xs text-ink-soft whitespace-nowrap shrink-0 tabular-nums ml-auto">
              {dimensions}
            </span>
          </div>

          <h3 className="font-serif text-lg sm:text-xl font-normal leading-snug text-ink group-hover:text-vermilion transition-colors duration-300">
            {artwork.title}
          </h3>

          <p className="text-xs sm:text-sm text-ink-soft leading-snug">
            {artwork.medium}
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-ink-soft tabular-nums">
            <span>{priceText}</span>
            {artwork.status !== 'available' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-vermilion font-medium">
                  {copy.common.status[artwork.status]}
                </span>
              </>
            )}
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
