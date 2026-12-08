'use client';

import { useCallback, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { Artwork, ArtworkStatus } from '@/src/data/artworks';
import type { Category, CategorySlug } from '@/src/data/categories';
import {
  DEFAULT_ARTWORK_FILTERS,
  filterAndSortArtworks,
  hasActiveArtworkFilters,
  parseArtworkFilters,
  serializeArtworkFilters,
  type ArtworkFilterState,
  type ArtworkSort,
  type SizeBucket,
} from '@/src/lib/gallery';
import { EASE_GALLERY } from '@/src/lib/motion';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { ArtworkCard } from './ArtworkCard';
import { PataBorder } from './PataBorder';
import { cn } from '@/lib/utils';

interface ArtworksCatalogProps {
  artworks: Artwork[];
  categories: Category[];
}

const STATUS_OPTIONS: { value: ArtworkStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'available', label: 'Available' },
  { value: 'reserved', label: 'Reserved' },
  { value: 'sold', label: 'Sold' },
];

const SIZE_OPTIONS: { value: SizeBucket | 'all'; label: string }[] = [
  { value: 'all', label: 'All sizes' },
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

const SORT_OPTIONS: { value: ArtworkSort; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
];

export function ArtworksCatalog({
  artworks,
  categories,
}: ArtworksCatalogProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filters = useMemo(
    () => parseArtworkFilters(searchParams),
    [searchParams]
  );

  const updateFilters = useCallback(
    (patch: Partial<ArtworkFilterState>) => {
      const next: ArtworkFilterState = { ...filters, ...patch };
      const qs = serializeArtworkFilters(next);
      router.replace(qs ? `/artworks?${qs}` : '/artworks', { scroll: false });
    },
    [filters, router]
  );

  const resetFilters = useCallback(() => {
    const qs = serializeArtworkFilters(DEFAULT_ARTWORK_FILTERS);
    router.replace(qs ? `/artworks?${qs}` : '/artworks', { scroll: false });
  }, [router]);

  const results = useMemo(
    () => filterAndSortArtworks(artworks, filters),
    [artworks, filters]
  );

  const activeCategoryName = useMemo(() => {
    if (filters.category === 'all') return null;
    return categories.find((c) => c.slug === filters.category)?.name ?? null;
  }, [categories, filters.category]);

  const activeFilterCount =
    (filters.status !== 'all' ? 1 : 0) +
    (filters.size !== 'all' ? 1 : 0) +
    (filters.sort !== 'featured' ? 1 : 0);

  const isFiltered = hasActiveArtworkFilters(filters);

  const chipClass = (active: boolean) =>
    cn(
      'inline-flex items-center justify-center min-h-[40px] lg:min-h-[36px] px-4 py-2 rounded-[2px] border text-xs font-medium tracking-[0.04em] whitespace-nowrap shrink-0 transition-[color,background-color,border-color,transform] duration-200 active:translate-y-px cursor-pointer',
      active
        ? 'bg-ink text-paper border-ink'
        : 'bg-paper text-ink-soft border-hairline hover:border-ink hover:text-ink'
    );

  return (
    <div>
      {/* Sticky filter bar positioned cleanly below the floating Capsule nav (no backdrop-blur < 768px) */}
      <div className="sticky top-[calc(84px+env(safe-area-inset-top))] lg:top-[calc(88px+env(safe-area-inset-top))] z-20 bg-paper md:bg-paper/95 md:backdrop-blur-md border-y border-hairline">
        <div className="gallery-container py-3 lg:py-4">
          {/* Top row: Category chips + Mobile filter toggle */}
          <div className="flex items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter by theme"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 -mx-1 px-1"
            >
              <button
                type="button"
                aria-pressed={filters.category === 'all'}
                onClick={() => updateFilters({ category: 'all' })}
                className={chipClass(filters.category === 'all')}
              >
                All themes
              </button>
              {categories.map((cat) => {
                const active = filters.category === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      updateFilters({
                        category: active ? 'all' : (cat.slug as CategorySlug),
                      })
                    }
                    className={chipClass(active)}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-expanded={mobileFiltersOpen}
              aria-controls="mobile-catalog-filters"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className={cn(
                'lg:hidden inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[2px] border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors',
                mobileFiltersOpen || activeFilterCount > 0
                  ? 'border-vermilion text-vermilion bg-paper'
                  : 'border-hairline text-ink bg-paper'
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="tabular-nums">({activeFilterCount})</span>
              )}
            </button>
          </div>

          {/* Desktop inline secondary controls */}
          <div className="hidden lg:flex items-center justify-between gap-6 mt-3.5 pt-3.5 border-t border-hairline/70">
            <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
              {/* Availability */}
              <div
                role="group"
                aria-label="Filter by availability"
                className="flex items-center gap-2"
              >
                <span className="gallery-label text-ink-soft mr-1">Status</span>
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={filters.status === opt.value}
                    onClick={() => updateFilters({ status: opt.value })}
                    className={cn(
                      'min-h-[32px] px-2.5 py-1 rounded-[2px] text-xs transition-colors cursor-pointer whitespace-nowrap',
                      filters.status === opt.value
                        ? 'bg-paper-deep text-ink font-medium border border-hairline'
                        : 'text-ink-soft hover:text-ink border border-transparent'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Size */}
              <div
                role="group"
                aria-label="Filter by size"
                className="flex items-center gap-2"
              >
                <span className="gallery-label text-ink-soft mr-1">Size</span>
                {SIZE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={filters.size === opt.value}
                    onClick={() => updateFilters({ size: opt.value })}
                    className={cn(
                      'min-h-[32px] px-2.5 py-1 rounded-[2px] text-xs transition-colors cursor-pointer whitespace-nowrap',
                      filters.size === opt.value
                        ? 'bg-paper-deep text-ink font-medium border border-hairline'
                        : 'text-ink-soft hover:text-ink border border-transparent'
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Sort & Reset */}
            <div className="flex items-center gap-4 shrink-0">
              {isFiltered && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 min-h-[32px] text-xs text-vermilion hover:text-ink transition-colors cursor-pointer whitespace-nowrap"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear filters
                </button>
              )}

              <label className="flex items-center gap-2 text-xs text-ink-soft">
                <span className="gallery-label">Sort</span>
                <select
                  aria-label="Sort artworks"
                  value={filters.sort}
                  onChange={(e) =>
                    updateFilters({ sort: e.target.value as ArtworkSort })
                  }
                  className="min-h-[34px] rounded-[2px] border border-hairline bg-paper px-2.5 py-1 text-xs text-ink focus:border-vermilion focus:outline-none cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Mobile collapsible secondary filter drawer */}
          {mobileFiltersOpen && (
            <div
              id="mobile-catalog-filters"
              className="lg:hidden mt-3 pt-3.5 border-t border-hairline space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block">
                  <span className="gallery-label text-ink-soft block mb-1.5">
                    Availability
                  </span>
                  <select
                    value={filters.status}
                    onChange={(e) =>
                      updateFilters({
                        status: e.target.value as ArtworkStatus | 'all',
                      })
                    }
                    className="w-full min-h-[42px] rounded-[2px] border border-hairline bg-paper px-3 text-sm text-ink"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="gallery-label text-ink-soft block mb-1.5">
                    Size
                  </span>
                  <select
                    value={filters.size}
                    onChange={(e) =>
                      updateFilters({
                        size: e.target.value as SizeBucket | 'all',
                      })
                    }
                    className="w-full min-h-[42px] rounded-[2px] border border-hairline bg-paper px-3 text-sm text-ink"
                  >
                    {SIZE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="gallery-label text-ink-soft block mb-1.5">
                    Sort
                  </span>
                  <select
                    value={filters.sort}
                    onChange={(e) =>
                      updateFilters({ sort: e.target.value as ArtworkSort })
                    }
                    className="w-full min-h-[42px] rounded-[2px] border border-hairline bg-paper px-3 text-sm text-ink"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {isFiltered && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-medium text-vermilion hover:text-ink cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Live result count & catalog grid */}
      <div className="gallery-container pt-8 pb-20 lg:pt-10 lg:pb-28">
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <p
            role="status"
            aria-live="polite"
            className="text-sm text-ink-soft tabular-nums"
          >
            Showing <strong className="font-medium text-ink">{results.length}</strong>{' '}
            {results.length === 1 ? 'artwork' : 'artworks'}
            {activeCategoryName ? ` in ${activeCategoryName}` : ''}
          </p>
        </div>

        {results.length === 0 ? (
          <div className="py-16 sm:py-24 max-w-xl mx-auto text-center">
            <PataBorder variant="divider" className="mb-10" />
            <p className="gallery-label text-ink-soft">No matching works</p>
            <h2 className="mt-3 font-serif text-3xl font-light text-ink">
              No paintings match these filters.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-ink-soft">
              Try widening your availability or size selection, or reset all
              filters to browse the full collection.
            </p>
            <div className="mt-8">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-[2px] bg-vermilion text-paper text-sm font-medium hover:bg-ink transition-colors cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 lg:gap-x-8 gap-y-12 items-start">
            {results.map((artwork, idx) => (
              <motion.div
                key={artwork.slug}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, ease: EASE_GALLERY }}
              >
                <ArtworkCard artwork={artwork} index={idx % 4} />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
