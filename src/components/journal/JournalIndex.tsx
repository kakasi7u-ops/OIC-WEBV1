'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  LayoutGrid,
  List,
  Search,
  X,
} from 'lucide-react';
import { copy } from '@/src/config/copy';
import type { JournalCategory, JournalPost } from '@/src/data/posts';
import {
  computePostReadingTime,
  filterJournalPosts,
  formatPublishedDate,
  getJournalCategoryCounts,
  JOURNAL_CATEGORIES_LIST,
  parseJournalSearchParams,
  serializeJournalSearchParams,
  type JournalViewMode,
} from '@/src/lib/journal';
import { EASE_GALLERY, STAGGER_TIGHT } from '@/src/lib/motion';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { ArtImage } from '@/src/components/art/ArtImage';
import { PataBorder } from '@/src/components/art/PataBorder';
import { CursorZone } from '@/src/components/ui/CursorLabel';
import { cn } from '@/lib/utils';

type CategoryFilter = JournalCategory | 'All';

const FILTER_OPTIONS: readonly CategoryFilter[] = [
  'All',
  ...JOURNAL_CATEGORIES_LIST,
];

const ARCHIVE_PAGE_SIZE = 9;

interface JournalIndexProps {
  posts: JournalPost[];
}

/**
 * Interactive Journal archive with URL-synced category filter, instant search,
 * Grid/Index layout toggle, fine-pointer hover preview, and incremental loading.
 */
export function JournalIndex({ posts }: JournalIndexProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReducedMotion = usePrefersReducedMotion();

  const urlState = useMemo(
    () => parseJournalSearchParams(searchParams),
    [searchParams]
  );

  // Instant search input state synchronized with URL query param
  const [searchText, setSearchText] = useState(urlState.q);
  const [prevUrlQ, setPrevUrlQ] = useState(urlState.q);
  if (urlState.q !== prevUrlQ) {
    setPrevUrlQ(urlState.q);
    setSearchText(urlState.q);
  }

  // Pagination ("Load more") visible count for the archive below the featured story
  const filterSignature = `${urlState.category}::${searchText.trim().toLowerCase()}`;
  const [visibleLimit, setVisibleLimit] = useState(ARCHIVE_PAGE_SIZE);
  const [prevSignature, setPrevSignature] = useState(filterSignature);
  if (filterSignature !== prevSignature) {
    setPrevSignature(filterSignature);
    setVisibleLimit(ARCHIVE_PAGE_SIZE);
  }

  // Fine-pointer desktop hover preview state for Index view (pure transform/opacity)
  const [finePointer, setFinePointer] = useState(false);
  const [hoveredPost, setHoveredPost] = useState<JournalPost | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFinePointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const updateUrl = useCallback(
    (next: {
      category?: CategoryFilter;
      view?: JournalViewMode;
      q?: string;
    }) => {
      const merged = {
        category: next.category ?? urlState.category,
        view: next.view ?? urlState.view,
        q: next.q !== undefined ? next.q : searchText,
      };
      const qs = serializeJournalSearchParams(merged);
      router.replace(qs ? `/journal?${qs}` : '/journal', { scroll: false });
    },
    [router, searchText, urlState.category, urlState.view]
  );

  // Debounce URL sync for instant search typing while filtering immediately in memory
  useEffect(() => {
    const trimmed = searchText.trim();
    if (trimmed === urlState.q) return;
    const timer = window.setTimeout(() => {
      const qs = serializeJournalSearchParams({
        category: urlState.category,
        view: urlState.view,
        q: trimmed,
      });
      router.replace(qs ? `/journal?${qs}` : '/journal', { scroll: false });
    }, 220);
    return () => window.clearTimeout(timer);
  }, [router, searchText, urlState.category, urlState.q, urlState.view]);

  const categoryCounts = useMemo(() => getJournalCategoryCounts(posts), [posts]);

  const filteredPosts = useMemo(
    () =>
      filterJournalPosts(posts, {
        category: urlState.category,
        q: searchText,
      }),
    [posts, urlState.category, searchText]
  );

  const hasActiveFilter =
    urlState.category !== 'All' || searchText.trim().length > 0;

  // Featured story renders at top on the unfiltered "All" view
  const featuredPost = !hasActiveFilter ? filteredPosts[0] : undefined;
  const archivePosts = featuredPost ? filteredPosts.slice(1) : filteredPosts;
  const visibleArchivePosts = archivePosts.slice(0, visibleLimit);
  const remainingCount = Math.max(
    0,
    archivePosts.length - visibleArchivePosts.length
  );

  const handleResetFilters = () => {
    setSearchText('');
    setVisibleLimit(ARCHIVE_PAGE_SIZE);
    updateUrl({ category: 'All', q: '' });
  };

  const handleIndexMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!finePointer || !previewRef.current) return;
    const width = 260;
    const height = 196;
    const offsetX = 28;
    const offsetY = -height / 2;
    const maxX = window.innerWidth - width - 24;
    const clampedX = Math.max(16, Math.min(maxX, e.clientX + offsetX));
    const clampedY = Math.max(
      104,
      Math.min(window.innerHeight - height - 24, e.clientY + offsetY)
    );
    previewRef.current.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
  };

  const featuredHero = featuredPost
    ? featuredPost.heroImage ?? featuredPost.image
    : null;
  const featuredDate = featuredPost
    ? formatPublishedDate(featuredPost.publishedAt)
    : null;

  return (
    <div>
      {/* Editorial Masthead — no hero image, quiet museum-publication typography */}
      <header className="pb-10 lg:pb-12 border-b border-hairline">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
          <div className="lg:col-span-7">
            <p className="gallery-label text-ink-soft tabular-nums">
              {copy.journal.publicationEyebrow(posts.length)}
            </p>
            <h1 className="gallery-h1 mt-4 text-ink">
              {copy.nav.items.journal}
            </h1>
            <p className="mt-4 max-w-[54ch] text-ink-soft leading-[1.68]">
              Quiet notes on Odisha’s scroll painting tradition, natural pigment
              craft, and living with Patachitra.
            </p>
          </div>

          {/* Masthead Category Index with counts (unboxed typographic index) */}
          <nav
            aria-label={copy.journal.categoriesNavAriaLabel}
            className="lg:col-span-5 lg:justify-self-end w-full lg:w-auto"
          >
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t lg:border-t-0 border-hairline pt-4 lg:pt-0 text-sm">
              {FILTER_OPTIONS.map((option) => {
                const isActive = option === urlState.category;
                const count = categoryCounts[option];
                return (
                  <li key={option}>
                    <button
                      type="button"
                      onClick={() => updateUrl({ category: option })}
                      aria-current={isActive ? 'true' : undefined}
                      className={cn(
                        'inline-flex items-baseline gap-1.5 min-h-[44px] py-2 border-b transition-colors cursor-pointer whitespace-nowrap',
                        isActive
                          ? 'border-vermilion text-vermilion font-medium'
                          : 'border-transparent text-ink-soft hover:text-ink hover:border-hairline-strong'
                      )}
                    >
                      <span>{option}</span>
                      <span className="text-xs tabular-nums opacity-75">
                        ({count})
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>

      {/* Sticky Filter & View Bar below the floating capsule (top = nav height + 24px)
          Zero backdrop-blur below 768px for mid-range mobile smoothness */}
      <div className="sticky top-[88px] lg:top-[92px] z-30 -mx-4 px-4 sm:-mx-6 sm:px-6 md:-mx-8 md:px-8 lg:-mx-12 lg:px-12 py-3.5 border-b border-hairline bg-paper md:bg-paper/92 md:backdrop-blur-[12px]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Category buttons synced to URL */}
          <div
            role="group"
            aria-label={copy.journal.categoryGroupAriaLabel}
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = option === urlState.category;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => updateUrl({ category: option })}
                  className={cn(
                    'min-h-[40px] px-3.5 py-1.5 rounded-[2px] border text-xs font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap shrink-0',
                    isActive
                      ? 'border-ink bg-ink text-paper'
                      : 'border-hairline bg-paper text-ink-soft hover:border-ink hover:text-ink'
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {/* Search input + Segmented Grid / Index view switch */}
          <div className="flex items-center gap-2.5 w-full md:w-auto">
            <div className="relative flex-1 md:w-56 lg:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-soft"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                aria-label={copy.journal.searchAriaLabel}
                placeholder={copy.journal.searchPlaceholder}
                className="w-full min-h-[40px] rounded-[2px] border border-hairline bg-paper pl-8 pr-7 py-1.5 text-sm text-ink placeholder:text-ink-soft/65 focus:border-vermilion focus:outline-none transition-colors"
              />
              {searchText.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchText('');
                    updateUrl({ q: '' });
                  }}
                  aria-label={copy.journal.clearSearchAriaLabel}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center text-ink-soft hover:text-vermilion cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Segmented Grid / Index switch synced to ?view= */}
            <div
              role="group"
              aria-label={copy.journal.viewSwitchAriaLabel}
              className="inline-flex items-center rounded-[2px] border border-hairline bg-paper p-0.5 shrink-0"
            >
              <button
                type="button"
                aria-pressed={urlState.view === 'grid'}
                onClick={() => updateUrl({ view: 'grid' })}
                className={cn(
                  'inline-flex items-center gap-1.5 min-h-[36px] px-3 text-xs font-medium uppercase tracking-[0.1em] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap',
                  urlState.view === 'grid'
                    ? 'bg-ink text-paper'
                    : 'text-ink-soft hover:text-ink'
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.journal.viewGrid}</span>
              </button>
              <button
                type="button"
                aria-pressed={urlState.view === 'index'}
                onClick={() => updateUrl({ view: 'index' })}
                className={cn(
                  'inline-flex items-center gap-1.5 min-h-[36px] px-3 text-xs font-medium uppercase tracking-[0.1em] rounded-[2px] transition-colors cursor-pointer whitespace-nowrap',
                  urlState.view === 'index'
                    ? 'bg-ink text-paper'
                    : 'text-ink-soft hover:text-ink'
                )}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.journal.viewIndex}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live result count status line */}
      <div className="pt-6 flex items-center justify-between gap-4">
        <p
          role="status"
          aria-live="polite"
          className="gallery-label text-ink-soft tabular-nums"
        >
          {filteredPosts.length === 0
            ? copy.journal.noMatchingStories
            : copy.journal.showingCount(
                (featuredPost ? 1 : 0) + visibleArchivePosts.length,
                filteredPosts.length
              )}
        </p>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="text-xs text-ink-soft hover:text-vermilion underline underline-offset-4 cursor-pointer min-h-[36px] px-1"
          >
            {copy.journal.resetFilters}
          </button>
        )}
      </div>

      {/* Designed Empty State */}
      {filteredPosts.length === 0 && (
        <div className="mt-8 rounded-[2px] border border-hairline bg-paper-deep/45 px-6 py-16 sm:py-20 text-center">
          <p className="gallery-label text-ink-soft">
            {copy.journal.emptyEyebrow}
          </p>
          <h2 className="mt-3 font-serif text-2xl sm:text-3xl font-light text-ink">
            {copy.journal.emptyHeading(searchText.trim() || urlState.category)}
          </h2>
          <p className="mt-3 text-sm text-ink-soft max-w-[42ch] mx-auto leading-relaxed">
            {copy.journal.emptyBody}
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-6 inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-[2px] bg-ink text-paper text-sm font-medium hover:bg-vermilion transition-colors cursor-pointer"
          >
            {copy.journal.viewAllStories}
          </button>
        </div>
      )}

      {/* Featured Story (asymmetric large layout, pata-border reveal on hover) */}
      {featuredPost && featuredHero && (
        <article className="py-10 lg:py-14 border-b border-hairline">
          <CursorZone label={copy.common.view}>
            <Link
              href={`/journal/${featuredPost.slug}`}
              className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
            >
              <div className="lg:col-span-7">
                <PataBorder
                  variant="frame"
                  interactive
                  prominent
                  className="bg-paper wall-hang-shadow"
                >
                  <ArtImage
                    src={featuredHero.src}
                    alt={featuredHero.alt}
                    w={featuredHero.w}
                    h={featuredHero.h}
                    seed={featuredPost.slug}
                    dimensionsLabel={copy.journal.featuredImageLabel}
                    priority
                    ambient
                  />
                </PataBorder>
              </div>

              <div className="lg:col-span-5">
                <div className="flex flex-wrap items-center gap-2.5 gallery-label text-ink-soft">
                  <span className="text-vermilion">
                    {copy.journal.featuredBadge}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredPost.category}</span>
                  {featuredDate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <time dateTime={featuredPost.publishedAt ?? undefined}>
                        {featuredDate}
                      </time>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {copy.common.minRead(computePostReadingTime(featuredPost))}
                  </span>
                </div>

                <h2 className="mt-4 font-serif text-3xl sm:text-4xl lg:text-[2.625rem] font-light leading-[1.1] tracking-[-0.018em] text-ink group-hover:text-vermilion transition-colors">
                  {featuredPost.title}
                </h2>

                <p className="mt-4 max-w-[48ch] text-ink-soft leading-[1.68]">
                  {featuredPost.dek}
                </p>

                <span className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-ink border-b border-hairline pb-1 group-hover:border-vermilion group-hover:text-vermilion transition-colors">
                  <span>{copy.journal.readStory}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          </CursorZone>
        </article>
      )}

      {/* Archive Section: Grid or Index */}
      {visibleArchivePosts.length > 0 && (
        <section
          aria-label={copy.journal.archiveAriaLabel}
          className="pt-12 lg:pt-16"
        >
          {urlState.view === 'grid' ? (
            <div
              className={cn(
                'grid grid-cols-1 gap-x-9 gap-y-12 lg:gap-y-16',
                visibleArchivePosts.length === 1
                  ? 'max-w-[680px]'
                  : visibleArchivePosts.length === 2
                    ? 'md:grid-cols-2'
                    : 'md:grid-cols-2 lg:grid-cols-3'
              )}
            >
              {visibleArchivePosts.map((post, index) => {
                const img = post.heroImage ?? post.image;
                const dateLabel = formatPublishedDate(post.publishedAt);
                const minutes = computePostReadingTime(post);
                // Subtle editorial cadence on 3-column archives (varied card heights)
                const tallVariant =
                  visibleArchivePosts.length >= 3 && index % 3 === 1;

                return (
                  <motion.article
                    key={post.slug}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, y: 12 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : {
                            duration: 0.42,
                            delay: Math.min(index % ARCHIVE_PAGE_SIZE, 6) * STAGGER_TIGHT,
                            ease: EASE_GALLERY,
                          }
                    }
                    className="flex flex-col border-t border-hairline pt-6"
                  >
                    <CursorZone label={copy.common.view}>
                      <Link
                        href={`/journal/${post.slug}`}
                        className="group flex flex-col flex-1"
                      >
                        <div className="border border-hairline bg-paper p-2 rounded-[2px] wall-hang-shadow">
                          <ArtImage
                            src={img.src}
                            alt={img.alt}
                            w={tallVariant ? 800 : img.w}
                            h={tallVariant ? 920 : img.h}
                            seed={post.slug}
                            dimensionsLabel={post.category}
                            ambient
                          />
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-2 gallery-label text-ink-soft">
                          <span>{post.category}</span>
                          {dateLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <time dateTime={post.publishedAt ?? undefined}>
                                {dateLabel}
                              </time>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {copy.common.minRead(minutes)}
                          </span>
                        </div>

                        <h3 className="mt-3 font-serif text-2xl sm:text-[1.65rem] font-normal leading-snug text-ink group-hover:text-vermilion transition-colors">
                          {post.title}
                        </h3>

                        <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-ink-soft max-w-[48ch]">
                          {post.dek}
                        </p>

                        <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-ink border-b border-hairline pb-1 self-start group-hover:border-vermilion group-hover:text-vermilion transition-colors">
                          <span>{copy.journal.readStory}</span>
                          <ArrowRight
                            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </span>
                      </Link>
                    </CursorZone>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            /* Index View: museum-publication typographic ledger + desktop hover preview */
            <div
              onMouseMove={handleIndexMouseMove}
              onMouseLeave={() => setHoveredPost(null)}
              className="relative border-t border-hairline"
            >
              <ol className="divide-y divide-hairline border-b border-hairline">
                {visibleArchivePosts.map((post, idx) => {
                  const number = String(
                    (featuredPost ? 2 : 1) + idx
                  ).padStart(2, '0');
                  const dateLabel = formatPublishedDate(post.publishedAt);
                  const minutes = computePostReadingTime(post);

                  return (
                    <motion.li
                      key={post.slug}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { opacity: 0, y: 8 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : {
                              duration: 0.35,
                              delay: Math.min(idx % ARCHIVE_PAGE_SIZE, 8) * 0.035,
                              ease: EASE_GALLERY,
                            }
                      }
                    >
                      <Link
                        href={`/journal/${post.slug}`}
                        onMouseEnter={() => {
                          if (finePointer) setHoveredPost(post);
                        }}
                        onFocus={() => {
                          if (finePointer) setHoveredPost(post);
                        }}
                        onBlur={() => setHoveredPost(null)}
                        className="group grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-baseline py-6 sm:py-7 px-2 -mx-2 rounded-[2px] hover:bg-paper-deep/45 transition-colors"
                      >
                        <div className="md:col-span-1 flex items-center gap-3">
                          <span className="gallery-label text-ink-soft tabular-nums">
                            {number}
                          </span>
                        </div>

                        <div className="md:col-span-6">
                          <h3 className="font-serif text-2xl sm:text-[1.85rem] font-light leading-snug text-ink group-hover:text-vermilion transition-colors">
                            {post.title}
                          </h3>
                          <p className="mt-1.5 text-sm text-ink-soft line-clamp-2 max-w-[54ch] md:hidden">
                            {post.dek}
                          </p>
                        </div>

                        <div className="md:col-span-2 gallery-label text-ink-soft">
                          {post.category}
                        </div>

                        <div className="md:col-span-3 flex items-center md:justify-end gap-3 text-xs text-ink-soft tabular-nums">
                          {dateLabel && (
                            <>
                              <time dateTime={post.publishedAt ?? undefined}>
                                {dateLabel}
                              </time>
                              <span aria-hidden="true">·</span>
                            </>
                          )}
                          <span>{copy.common.minRead(minutes)}</span>
                          <ArrowRight
                            className="h-4 w-4 text-ink-soft group-hover:text-vermilion transition-transform duration-200 group-hover:translate-x-0.5 shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    </motion.li>
                  );
                })}
              </ol>

              {/* Floating cursor-following preview (fine-pointer desktop only, pure transform/opacity) */}
              {finePointer && (
                <div
                  ref={previewRef}
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none fixed top-0 left-0 z-40 w-[260px] border border-hairline bg-paper p-2 rounded-[2px] wall-hang-shadow transition-opacity duration-200 will-change-transform',
                    hoveredPost ? 'opacity-100' : 'opacity-0'
                  )}
                >
                  {hoveredPost && (
                    <ArtImage
                      src={(hoveredPost.heroImage ?? hoveredPost.image).src}
                      alt=""
                      w={1200}
                      h={800}
                      seed={hoveredPost.slug}
                      dimensionsLabel={hoveredPost.category}
                      ambient
                    />
                  )}
                </div>
              )}
            </div>
          )}

          {/* Load More control (replaces pagination) */}
          {remainingCount > 0 && (
            <div className="mt-14 pt-8 border-t border-hairline flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-ink-soft tabular-nums">
                {copy.journal.moreInArchive(remainingCount)}
              </p>
              <button
                type="button"
                onClick={() =>
                  setVisibleLimit((prev) => prev + ARCHIVE_PAGE_SIZE)
                }
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-7 py-2.5 rounded-[2px] border border-ink bg-paper text-sm font-medium text-ink hover:bg-ink hover:text-paper transition-colors cursor-pointer whitespace-nowrap"
              >
                {copy.journal.loadMore}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
