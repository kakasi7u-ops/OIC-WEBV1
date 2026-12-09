'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { copy } from '@/src/config/copy';
import type { Artwork } from '@/src/data/artworks';
import { ArtworkCard } from '@/src/components/art/ArtworkCard';
import { CursorZone } from '@/src/components/ui/CursorLabel';

interface FeaturedWorksSectionProps {
  artworks: Artwork[];
}

export function FeaturedWorksSection({ artworks }: FeaturedWorksSectionProps) {
  const [first, second, third, fourth] = artworks;

  return (
    <section
      aria-labelledby="featured-works-heading"
      className="gallery-section bg-paper"
    >
      <div className="gallery-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 lg:mb-16">
          <div>
            <p className="gallery-label text-ink-soft">
              {copy.sections.featuredWorks.eyebrow}
            </p>
            <h2 id="featured-works-heading" className="gallery-h2 mt-3 text-ink">
              On the gallery wall
            </h2>
          </div>

          <Link
            href="/artworks"
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-ink border-b border-hairline hover:border-vermilion hover:text-vermilion transition-colors self-start sm:self-auto whitespace-nowrap shrink-0"
          >
            {copy.sections.featuredWorks.allArtworks}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Desktop (>= 1024px): Deliberate asymmetric wall-hung composition */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-x-12 xl:gap-x-16 gap-y-20 items-start">
          {first && (
            <div className="col-span-7">
              <ArtworkCard artwork={first} index={0} />
            </div>
          )}
          {second && (
            <div className="col-span-5 mt-16">
              <ArtworkCard artwork={second} index={1} />
            </div>
          )}
          {third && (
            <div className="col-span-5">
              <ArtworkCard artwork={third} index={2} />
            </div>
          )}
          {fourth && (
            <div className="col-span-7 mt-12">
              <ArtworkCard artwork={fourth} index={3} />
            </div>
          )}
        </div>

        {/* Mobile/Tablet (< 1024px): Horizontally scrollable/draggable card row */}
        <div className="lg:hidden">
          <CursorZone label={copy.common.drag}>
            <div
              role="region"
              aria-label={copy.sections.featuredWorks.carouselAriaLabel}
              tabIndex={0}
              className="flex gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-4 px-4 sm:-mx-6 sm:px-6 pb-2"
            >
              {artworks.map((piece, idx) => (
                <div
                  key={piece.slug}
                  className="w-[80vw] max-w-[340px] sm:w-[340px] shrink-0 snap-start"
                >
                  <ArtworkCard artwork={piece} index={idx} />
                </div>
              ))}
            </div>
          </CursorZone>
          <p className="mt-4 text-xs text-ink-soft">
            {copy.sections.featuredWorks.swipeHint}
          </p>
        </div>
      </div>
    </section>
  );
}
