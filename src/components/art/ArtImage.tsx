'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { copy } from '@/src/config/copy';
import { getAspectClass } from '@/src/lib/gallery';

export interface ArtImageProps {
  src: string | null;
  alt: string;
  w: number;
  h: number;
  seed?: string;
  dimensionsLabel?: string;
  priority?: boolean;
  /** Only ambient editorial photos may crop; artworks are always uncropped (object-contain) */
  ambient?: boolean;
  /** Compact thumbnail mode hides long placeholder copy to avoid clipping */
  compact?: boolean;
  sizes?: string;
  srcSet?: string;
  className?: string;
  matClassName?: string;
}

function hashSeed(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) % 997;
  }
  return hash;
}

/**
 * Renders uncropped artwork imagery on an archival recessed mat, or a deterministic
 * woven-cloth placeholder when photography (`src`) has not yet been provided.
 */
export function ArtImage({
  src,
  alt,
  w,
  h,
  seed = 'pata',
  dimensionsLabel,
  priority = false,
  ambient = false,
  compact = false,
  sizes = '(max-width: 768px) 92vw, (max-width: 1280px) 48vw, 42vw',
  srcSet,
  className,
  matClassName,
}: ArtImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const aspectClass = getAspectClass(w, h);
  const showPlaceholder = !src || failed;
  const variant = hashSeed(seed) % 3;

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden rounded-[2px] bg-paper-deep',
        !ambient && 'art-mat-recess',
        aspectClass,
        className
      )}
    >
      {showPlaceholder ? (
        <div
          role="img"
          aria-label={alt}
          className={cn(
            'absolute inset-0 flex flex-col items-center justify-center select-none',
            compact ? 'p-1.5' : 'p-3 sm:p-6 lg:p-8',
            matClassName
          )}
        >
          {/* Deterministic archival pata-cloth register framing */}
          <div
            className={cn(
              'relative flex h-full w-full flex-col items-center justify-center border border-hairline bg-paper/50 text-center overflow-hidden art-mat-recess',
              compact ? 'p-1' : 'px-3 py-2 sm:px-4 sm:py-6'
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute border border-hairline/75',
                compact ? 'inset-[2px]' : 'inset-[4px]'
              )}
            />

            {compact ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4 text-ink-soft/60 shrink-0"
                fill="none"
              >
                <path
                  d="M12 4L20 12L12 20L4 12L12 4Z"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <path
                  d="M12 8.5L15.5 12L12 15.5L8.5 12L12 8.5Z"
                  stroke="var(--color-ochre)"
                  strokeWidth="1"
                />
              </svg>
            ) : (
              <>
                {/* Subtle woven-cloth geometric motif (hidden on ultra-compact slots to protect legibility) */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 120 40"
                  className="hidden sm:block mb-3 h-6 w-20 text-ink-soft/45 shrink-0"
                  fill="none"
                >
                  <line x1="6" y1="20" x2="42" y2="20" stroke="currentColor" strokeWidth="0.9" />
                  <line x1="78" y1="20" x2="114" y2="20" stroke="currentColor" strokeWidth="0.9" />
                  {variant === 0 && (
                    <>
                      <path
                        d="M60 8L72 20L60 32L48 20L60 8Z"
                        stroke="currentColor"
                        strokeWidth="0.9"
                      />
                      <path
                        d="M60 14L66 20L60 26L54 20L60 14Z"
                        stroke="var(--color-ochre)"
                        strokeWidth="0.9"
                      />
                      <circle cx="60" cy="20" r="1.5" fill="currentColor" />
                    </>
                  )}
                  {variant === 1 && (
                    <>
                      <rect
                        x="49"
                        y="9"
                        width="22"
                        height="22"
                        stroke="currentColor"
                        strokeWidth="0.9"
                      />
                      <path
                        d="M60 12L68 20L60 28L52 20L60 12Z"
                        stroke="var(--color-ochre)"
                        strokeWidth="0.9"
                      />
                      <circle cx="44" cy="20" r="1.3" fill="currentColor" />
                      <circle cx="76" cy="20" r="1.3" fill="currentColor" />
                    </>
                  )}
                  {variant === 2 && (
                    <>
                      <circle cx="60" cy="20" r="11" stroke="currentColor" strokeWidth="0.9" />
                      <path
                        d="M60 13L67 20L60 27L53 20L60 13Z"
                        stroke="var(--color-ochre)"
                        strokeWidth="0.9"
                      />
                      <circle cx="60" cy="20" r="1.4" fill="currentColor" />
                    </>
                  )}
                </svg>

                <span className="font-sans text-[10px] sm:text-xs font-medium uppercase tracking-[0.10em] sm:tracking-[0.14em] leading-tight text-ink-soft">
                  {copy.common.photographPending}
                </span>
                {dimensionsLabel && (
                  <span className="mt-1 text-[10px] sm:text-xs text-ink-soft tabular-nums">
                    {dimensionsLabel}
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      ) : (
        <div
          className={cn(
            'absolute inset-0 flex items-center justify-center',
            ambient ? 'p-0' : 'p-4 sm:p-6',
            matClassName
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            srcSet={srcSet}
            sizes={sizes}
            alt={alt}
            width={w}
            height={h}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={cn(
              'h-full w-full transition-opacity duration-500',
              ambient ? 'object-cover' : 'object-contain',
              loaded ? 'opacity-100' : 'opacity-0'
            )}
          />
        </div>
      )}
    </div>
  );
}
