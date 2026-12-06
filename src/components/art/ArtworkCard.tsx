'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import type { Artwork } from '@/src/data/artworks';
import { formatDimensionsCm, formatPrice } from '@/src/lib/gallery';
import { EASE_GALLERY, VIEWPORT_ONCE } from '@/src/lib/motion';
import { useFinePointer } from '@/src/lib/useFinePointer';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { ArtImage } from './ArtImage';
import { PataBorder } from './PataBorder';
import { cn } from '@/lib/utils';

interface ArtworkCardProps {
  artwork: Artwork;
  className?: string;
  priority?: boolean;
  index?: number;
}

export function ArtworkCard({
  artwork,
  className,
  priority = false,
  index = 0,
}: ArtworkCardProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const finePointer = useFinePointer();
  const [hovered, setHovered] = useState(false);
  const matRef = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 320, damping: 28, mass: 0.4 });
  const smoothY = useSpring(rawY, { stiffness: 320, damping: 28, mass: 0.4 });

  const primaryImage = artwork.images[0];
  const dimensions = formatDimensionsCm(artwork.dimensionsCm);
  const priceText = formatPrice(artwork.price);
  const showViewCursor = finePointer && !prefersReducedMotion && hovered;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!finePointer || prefersReducedMotion || !matRef.current) return;
    const rect = matRef.current.getBoundingClientRect();
    rawX.set(e.clientX - rect.left);
    rawY.set(e.clientY - rect.top);
  };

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
      className={cn('group flex flex-col', className)}
    >
      <Link
        href={`/artworks/${artwork.slug}`}
        className="block focus-visible:outline-none"
        aria-label={`${artwork.title} — ${dimensions}, ${priceText}`}
      >
        <PataBorder variant="frame" interactive className="bg-paper">
          <div
            ref={matRef}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
            onPointerMove={handlePointerMove}
            className="relative overflow-hidden bg-paper-deep"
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

            {/* Fine-pointer-only floating "View" cursor label */}
            {finePointer && !prefersReducedMotion && (
              <motion.span
                aria-hidden="true"
                style={{ x: smoothX, y: smoothY }}
                initial={false}
                animate={{
                  opacity: showViewCursor ? 1 : 0,
                  scale: showViewCursor ? 1 : 0.9,
                }}
                transition={{ duration: 0.2, ease: EASE_GALLERY }}
                className="pointer-events-none absolute top-0 left-0 z-20 -translate-x-1/2 -translate-y-1/2 rounded-[2px] bg-ink px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-paper"
              >
                View
              </motion.span>
            )}
          </div>
        </PataBorder>

        {/* Museum caption plate */}
        <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-hairline/70 flex flex-col gap-1">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-3">
            <h3 className="font-serif text-base sm:text-xl font-normal leading-snug text-ink group-hover:text-vermilion transition-colors duration-300">
              {artwork.title}
            </h3>
            <span className="text-[11px] sm:text-xs text-ink-soft whitespace-nowrap shrink-0 tabular-nums">
              {dimensions}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-ink-soft leading-snug">
            {artwork.medium}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-ink-soft">
            <span>{priceText}</span>
            {artwork.status !== 'available' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="capitalize text-vermilion">{artwork.status}</span>
              </>
            )}
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
