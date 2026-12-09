'use client';

import Link from 'next/link';
import { useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { copy } from '@/src/config/copy';
import type { Artwork } from '@/src/data/artworks';
import { siteConfig } from '@/src/config/site';
import { formatDimensionsCm, formatPrice } from '@/src/lib/gallery';
import { EASE_GALLERY } from '@/src/lib/motion';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { ArtImage } from '@/src/components/art/ArtImage';
import { PataBorder } from '@/src/components/art/PataBorder';
import { GalleryLinkButton } from '@/src/components/ui/GalleryButton';
import { NoiseBackground } from '@/src/components/ui/NoiseBackground';
import { CursorZone } from '@/src/components/ui/CursorLabel';

interface HeroSectionProps {
  artwork: Artwork;
}

const HEADLINE_LINES = ['Stories ', 'painted ', 'on cloth.'] as const;

export function HeroSection({ artwork }: HeroSectionProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Subtle parallax capped at <= 6%
  const artworkY = useTransform(scrollYProgress, [0, 1], ['0%', '5.5%']);

  const heroImage = artwork.images[0];
  const dimensions = formatDimensionsCm(artwork.dimensionsCm);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="min-h-svh flex items-center pt-28 pb-16 sm:pt-32 lg:pt-36 lg:pb-24"
    >
      <div className="gallery-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 xl:gap-16 items-center">
          {/* Left 5 columns: Editorial copy & primary action */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE_GALLERY }}
              className="gallery-label text-ink-soft"
            >
              PATACHITRA · BHUBANESWAR
            </motion.p>

            <h1 id="hero-heading" className="gallery-h1 mt-4 text-ink">
              {HEADLINE_LINES.map((line, idx) => (
                <span key={line} className="block overflow-hidden pb-[0.06em]">
                  <motion.span
                    className="block"
                    initial={
                      prefersReducedMotion ? { opacity: 1 } : { y: '105%' }
                    }
                    animate={prefersReducedMotion ? { opacity: 1 } : { y: '0%' }}
                    transition={{
                      duration: 0.85,
                      delay: prefersReducedMotion ? 0 : 0.06 + idx * 0.06,
                      ease: EASE_GALLERY,
                    }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: prefersReducedMotion ? 0 : 0.2,
                ease: EASE_GALLERY,
              }}
              className="mt-6 max-w-[44ch] text-ink-soft"
            >
              {siteConfig.name} is a Bhubaneswar gallery of traditional
              Patachitra, each painting carrying a story from Odisha’s temples
              and epics.
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: prefersReducedMotion ? 0 : 0.28,
                ease: EASE_GALLERY,
              }}
              className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4"
            >
              <NoiseBackground
                containerClassName="w-fit p-[7px] rounded-full"
                gradientColors={[
                  'rgb(197, 138, 43)',
                  'rgb(168, 65, 42)',
                  'rgb(47, 58, 85)',
                ]}
                noiseIntensity={0.56}
              >
                <Link
                  href="/artworks"
                  className="group inline-flex items-center justify-center gap-2.5 min-h-[46px] px-6 py-2.5 rounded-full bg-linear-to-r from-[#241A12] via-[#2B2017] to-[#1A130D] text-[0.9375rem] font-medium tracking-[0.015em] text-paper shadow-[0px_1px_0px_0px_rgba(243,236,224,0.18)_inset,0px_1px_2px_0px_rgba(16,11,7,0.6)] transition-[transform,color,background-color] duration-150 hover:from-[#2D2118] hover:via-[#33251B] hover:to-[#221912] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion whitespace-nowrap"
                >
                  <span>{copy.sections.hero.viewArtworks}</span>
                  <ArrowRight
                    className="h-4 w-4 text-paper/90 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </NoiseBackground>

              <GalleryLinkButton href="/contact" variant="ghost">
                {copy.sections.hero.visitGallery}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </GalleryLinkButton>
            </motion.div>
          </div>

          {/* Right 7 columns: Wall-hung featured artwork on recessed archival mat */}
          <div className="lg:col-span-7 lg:pl-4 xl:pl-8">
            <motion.div
              style={prefersReducedMotion ? undefined : { y: artworkY }}
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, clipPath: 'inset(0% 0% 8% 0%)' }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
              }
              transition={{
                duration: 0.9,
                delay: prefersReducedMotion ? 0 : 0.12,
                ease: EASE_GALLERY,
              }}
              className="w-full max-w-[512px] lg:ml-auto"
            >
              <Link
                href={`/artworks/${artwork.slug}`}
                className="group block focus-visible:outline-none"
                aria-label={copy.sections.hero.featuredAriaLabel(
                  artwork.title,
                  dimensions
                )}
              >
                <PataBorder
                  variant="frame"
                  prominent
                  className="bg-paper wall-hang-shadow"
                >
                  <CursorZone
                    label={copy.common.view}
                    className="bg-paper-deep p-4 sm:p-6 lg:p-8 overflow-hidden"
                  >
                    <ArtImage
                      src={heroImage.src}
                      alt={heroImage.alt}
                      w={heroImage.w}
                      h={heroImage.h}
                      seed={artwork.slug}
                      dimensionsLabel={dimensions}
                      priority
                    />
                  </CursorZone>
                </PataBorder>

                {/* Museum caption plate */}
                <div className="mt-4 pt-3 border-t border-hairline flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 sm:gap-6">
                  <div>
                    <p className="gallery-label text-ink-soft tabular-nums mb-1">
                      {copy.common.accessionNumber(0)}
                    </p>
                    <p className="font-serif text-lg sm:text-xl font-normal text-ink group-hover:text-vermilion transition-colors duration-300">
                      {artwork.title}
                    </p>
                    <p className="text-sm text-ink-soft">{artwork.medium}</p>
                  </div>
                  <div className="text-xs text-ink-soft sm:text-right shrink-0 tabular-nums">
                    <p>{dimensions}</p>
                    <p className="mt-1">{formatPrice(artwork.price)}</p>
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
