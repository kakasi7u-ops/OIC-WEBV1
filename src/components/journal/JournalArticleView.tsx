'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Maximize2,
} from 'lucide-react';
import { copy } from '@/src/config/copy';
import { siteConfig } from '@/src/config/site';
import { artworks, type Artwork } from '@/src/data/artworks';
import type { JournalPost } from '@/src/data/posts';
import { formatDimensionsCm } from '@/src/lib/gallery';
import {
  collectPostLightboxImages,
  computePostReadingTime,
  extractPostHeadings,
  formatPublishedDate,
  getAdjacentPosts,
  getGalleryArtworksForPost,
} from '@/src/lib/journal';
import { useScrollControl } from '@/src/components/layout/SmoothScrollProvider';
import { ArtImage } from '@/src/components/art/ArtImage';
import { ArtworkCard } from '@/src/components/art/ArtworkCard';
import { PataBorder } from '@/src/components/art/PataBorder';
import { JournalShareBar } from './JournalShareBar';
import { cn } from '@/lib/utils';

const JournalBlockRenderer = dynamic(
  () =>
    import('./JournalBlockRenderer').then((mod) => mod.JournalBlockRenderer),
  {
    loading: () => (
      <div className="space-y-5" aria-hidden="true">
        <div className="paper-skeleton h-5 w-full" />
        <div className="paper-skeleton h-5 w-11/12" />
        <div className="paper-skeleton h-5 w-4/5" />
        <div className="paper-skeleton h-64 w-full mt-8" />
      </div>
    ),
  }
);

const ArtworkLightbox = dynamic(
  () =>
    import('@/src/components/art/ArtworkLightbox').then(
      (mod) => mod.ArtworkLightbox
    ),
  { ssr: false }
);

const EnquireSheet = dynamic(
  () =>
    import('@/src/components/ui/EnquireSheet').then((mod) => mod.EnquireSheet),
  { ssr: false }
);

interface JournalArticleViewProps {
  post: JournalPost;
  allPosts: JournalPost[];
  readingMinutes: number;
  pageUrl: string | null;
}

interface ActiveEnquiryState {
  open: boolean;
  title: string;
  dimensions?: string;
  slugs?: string[];
}

/**
 * Museum-publication article layout with sticky TOC scrollspy, quiet reading
 * column, shared Lightbox, and lazy-loaded EnquireSheet.
 */
export function JournalArticleView({
  post,
  allPosts,
  readingMinutes,
  pageUrl,
}: JournalArticleViewProps) {
  const { scrollToElement } = useScrollControl();

  const headings = useMemo(
    () => extractPostHeadings(post.blocks),
    [post.blocks]
  );
  const lightboxEntries = useMemo(
    () => collectPostLightboxImages(post),
    [post]
  );
  const lightboxImages = useMemo(
    () => lightboxEntries.map((entry) => entry.image),
    [lightboxEntries]
  );
  const lightboxIndexByKey = useMemo(() => {
    const map = new Map<string, number>();
    lightboxEntries.forEach((entry, idx) => map.set(entry.key, idx));
    return map;
  }, [lightboxEntries]);

  const galleryWorks = useMemo(
    () => getGalleryArtworksForPost(post, artworks, 3),
    [post]
  );
  const { prev: prevPost, next: nextPost } = useMemo(
    () => getAdjacentPosts(allPosts, post.slug),
    [allPosts, post.slug]
  );
  const formattedDate = formatPublishedDate(post.publishedAt);

  // TOC scrollspy state
  const [activeHeadingId, setActiveHeadingId] = useState<string>(
    headings[0]?.id ?? ''
  );
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  // Shared Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const lightboxReturnRef = useRef<HTMLElement | null>(null);

  // Shared EnquireSheet state (used by "Artwork in focus" blocks & closing CTA)
  const [enquiryMounted, setEnquiryMounted] = useState(false);
  const [enquiryState, setEnquiryState] = useState<ActiveEnquiryState>({
    open: false,
    title: '',
  });
  const enquiryReturnRef = useRef<HTMLElement | null>(null);

  // Print URL (falls back to window.location.href on the client when siteUrl is not yet configured)
  const fallbackPrintUrl = pageUrl ?? `/journal/${post.slug}`;
  const resolvedPrintUrl = useSyncExternalStore(
    () => () => {},
    () => pageUrl ?? window.location.href,
    () => fallbackPrintUrl
  );

  // Scroll-position TOC scrollspy (reliable at every offset, including fast jumps)
  useEffect(() => {
    if (headings.length === 0 || typeof window === 'undefined') {
      return;
    }

    const headingIds = headings.map((h) => h.id);
    let rafId = 0;

    const updateActiveHeading = () => {
      const elements = headingIds
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null);

      if (elements.length === 0) return;

      const threshold = 160;
      let currentId = elements[0].id;
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= threshold) {
          currentId = el.id;
        } else {
          break;
        }
      }
      setActiveHeadingId(currentId);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateActiveHeading();
      });
    };

    const initTimer = window.setTimeout(updateActiveHeading, 200);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.clearTimeout(initTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [headings]);

  const handleTocSelect = useCallback(
    (id: string) => {
      setActiveHeadingId(id);
      setMobileTocOpen(false);
      scrollToElement(id, -96);
    },
    [scrollToElement]
  );

  const handleOpenLightbox = useCallback(
    (key: string, triggerEl: HTMLElement | null) => {
      const idx = lightboxIndexByKey.get(key);
      if (idx === undefined) return;
      lightboxReturnRef.current = triggerEl;
      setLightboxIndex(idx);
      setLightboxOpen(true);
    },
    [lightboxIndexByKey]
  );

  const handleEnquireArtwork = useCallback(
    (artwork: Artwork, triggerEl: HTMLElement | null) => {
      enquiryReturnRef.current = triggerEl;
      setEnquiryMounted(true);
      setEnquiryState({
        open: true,
        title: artwork.title,
        dimensions: formatDimensionsCm(artwork.dimensionsCm),
        slugs: [artwork.slug],
      });
    },
    []
  );

  const handleEnquireTheme = useCallback(
    (triggerEl: HTMLElement | null) => {
      enquiryReturnRef.current = triggerEl;
      setEnquiryMounted(true);
      setEnquiryState({
        open: true,
        title: `${post.category} — ${post.title}`,
        slugs: post.artworkSlugs.length > 0 ? post.artworkSlugs : undefined,
      });
    },
    [post.category, post.title, post.artworkSlugs]
  );

  const activeLightboxEntry = lightboxEntries[lightboxIndex];

  return (
    <>
      <article className="journal-print-article pt-28 sm:pt-36 pb-20 sm:pb-28 bg-paper">
        <div className="gallery-container">
          {/* Breadcrumb */}
          <nav
            aria-label={copy.journal.breadcrumbAriaLabel}
            className="mb-8 sm:mb-10 no-print"
          >
            <Link
              href="/journal"
              className="inline-flex items-center gap-2 min-h-[44px] text-sm text-ink-soft hover:text-vermilion transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{copy.journal.allJournalStories}</span>
            </Link>
          </nav>

          {/* Story Header */}
          <header className="max-w-[78ch] mx-auto xl:text-center">
            <div className="flex flex-wrap items-center xl:justify-center gap-x-3 gap-y-1 gallery-label text-ink-soft">
              <span className="text-vermilion">{post.category}</span>
              {formattedDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <time dateTime={post.publishedAt ?? undefined}>
                    {formattedDate}
                  </time>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {copy.common.minRead(readingMinutes)}
              </span>
            </div>

            <h1 className="journal-article-h1 mt-4 sm:mt-5 text-ink">
              {post.title}
            </h1>

            <p className="mt-6 max-w-[60ch] xl:mx-auto font-serif text-xl sm:text-[1.4375rem] font-light leading-[1.45] text-ink-soft">
              {post.dek}
            </p>

            {post.author && (
              <p className="mt-5 font-sans text-xs uppercase tracking-[0.14em] text-ink-soft">
                {copy.journal.byAuthor}{' '}
                <span className="text-ink font-medium">{post.author}</span>
              </p>
            )}

            {/* Mobile & Tablet compact "In this story" TOC dropdown */}
            {headings.length > 0 && (
              <div className="mt-7 xl:hidden text-left no-print">
                <div className="rounded-[2px] border border-hairline bg-paper-deep/45">
                  <button
                    type="button"
                    aria-expanded={mobileTocOpen}
                    aria-controls="mobile-story-toc"
                    onClick={() => setMobileTocOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between gap-4 min-h-[48px] px-4 py-3 text-left cursor-pointer"
                  >
                    <span className="gallery-label text-ink">
                      {copy.journal.inThisStory}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        'h-4 w-4 text-ink-soft transition-transform duration-200',
                        mobileTocOpen && 'rotate-180'
                      )}
                    />
                  </button>

                  {mobileTocOpen && (
                    <nav
                      id="mobile-story-toc"
                      aria-label={copy.journal.inThisStory}
                      className="border-t border-hairline px-4 py-3"
                    >
                      <ol className="space-y-1">
                        {headings.map((heading) => {
                          const isCurrent = activeHeadingId === heading.id;
                          return (
                            <li
                              key={heading.id}
                              className={cn(heading.level === 3 && 'pl-4')}
                            >
                              <button
                                type="button"
                                onClick={() => handleTocSelect(heading.id)}
                                className={cn(
                                  'flex w-full items-center gap-2.5 min-h-[44px] py-1.5 text-left text-sm transition-colors cursor-pointer',
                                  isCurrent
                                    ? 'text-vermilion font-medium'
                                    : 'text-ink-soft hover:text-ink'
                                )}
                              >
                                <span
                                  aria-hidden="true"
                                  className={cn(
                                    'h-[5px] w-[5px] shrink-0 rotate-45 transition-opacity',
                                    isCurrent
                                      ? 'bg-vermilion opacity-100'
                                      : 'bg-hairline opacity-80'
                                  )}
                                />
                                <span>{heading.text}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ol>
                    </nav>
                  )}
                </div>
              </div>
            )}
          </header>

          {/* Full-bleed / Wide Hero Image on Archival Mat */}
          {post.heroImage && (
            <figure className="mt-10 sm:mt-14 max-w-[1160px] mx-auto print-avoid-break">
              <PataBorder
                variant="frame"
                prominent
                className="bg-paper wall-hang-shadow"
              >
                <button
                  type="button"
                  onClick={(e) => handleOpenLightbox('hero', e.currentTarget)}
                  aria-label={copy.journal.inspectLeadAriaLabel(post.heroImage.alt)}
                  className="group relative block w-full text-left cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                >
                  <ArtImage
                    src={post.heroImage.src}
                    alt={post.heroImage.alt}
                    w={post.heroImage.w}
                    h={post.heroImage.h}
                    seed={post.slug}
                    dimensionsLabel={post.category}
                    priority
                    ambient
                  />
                  <span
                    aria-hidden="true"
                    className="no-print absolute bottom-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 rounded-[2px] border border-hairline bg-paper/95 px-2.5 py-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.12em] text-ink opacity-90 group-hover:opacity-100 group-hover:border-vermilion group-hover:text-vermilion transition-colors"
                  >
                    <Maximize2 className="h-3 w-3" />
                    <span>{copy.journal.inspect}</span>
                  </span>
                </button>
              </PataBorder>
              {post.heroImage.caption && (
                <figcaption className="mt-3.5 max-w-[66ch] mx-auto xl:text-center font-sans text-xs sm:text-[0.8125rem] leading-relaxed text-ink-soft">
                  {post.heroImage.caption}
                </figcaption>
              )}
            </figure>
          )}

          {/* 3-Column Museum Reading Grid */}
          <div className="journal-print-grid mt-12 sm:mt-16 xl:grid xl:grid-cols-[200px_minmax(0,66ch)_180px] xl:justify-center xl:gap-12 2xl:gap-16 items-start">
            {/* Left Sticky Rail: Table of Contents */}
            <aside className="hidden xl:block sticky top-28 no-print">
              {headings.length > 0 && (
                <nav
                  aria-label={copy.journal.tocAriaLabel}
                  className="space-y-4"
                >
                  <p className="gallery-label text-ink-soft">
                    {copy.journal.inThisStory}
                  </p>
                  <ol className="space-y-2 border-l border-hairline pl-4">
                    {headings.map((heading) => {
                      const isCurrent = activeHeadingId === heading.id;
                      return (
                        <li
                          key={heading.id}
                          className={cn(heading.level === 3 && 'pl-3')}
                        >
                          <a
                            href={`#${heading.id}`}
                            onClick={(e) => {
                              e.preventDefault();
                              handleTocSelect(heading.id);
                            }}
                            aria-current={isCurrent ? 'location' : undefined}
                            className={cn(
                              'group relative flex items-start gap-2.5 py-1 text-[0.8125rem] leading-snug transition-colors',
                              isCurrent
                                ? 'text-ink font-medium'
                                : 'text-ink-soft hover:text-vermilion'
                            )}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                'mt-[0.42em] h-[5px] w-[5px] shrink-0 rotate-45 bg-vermilion transition-opacity duration-200',
                                isCurrent ? 'opacity-100' : 'opacity-0'
                              )}
                            />
                            <span>{heading.text}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ol>
                </nav>
              )}
            </aside>

            {/* Center Quiet Reading Column (62-68ch) */}
            <div className="journal-print-column max-w-[66ch] mx-auto xl:mx-0 w-full">
              <JournalBlockRenderer
                blocks={post.blocks}
                postSlug={post.slug}
                onOpenLightbox={handleOpenLightbox}
                onEnquireArtwork={handleEnquireArtwork}
              />

              {/* Mobile / Tablet Inline Share Bar */}
              <div className="mt-14 xl:hidden no-print">
                <JournalShareBar
                  title={post.title}
                  slug={post.slug}
                  variant="inline"
                />
              </div>

              {/* Print-only Source URL Footer */}
              <p className="journal-print-url">
                {copy.journal.printSourceFooter(siteConfig.name, resolvedPrintUrl)}
              </p>
            </div>

            {/* Right Sticky Rail: Quiet Share Controls */}
            <aside className="hidden xl:block sticky top-28 no-print">
              <JournalShareBar
                title={post.title}
                slug={post.slug}
                variant="rail"
              />
            </aside>
          </div>

          {/* Ending Section 1: "From the gallery" (3 related artworks) */}
          {galleryWorks.length > 0 && (
            <section
              aria-labelledby="from-the-gallery-heading"
              className="mt-20 sm:mt-28 no-print"
            >
              <PataBorder variant="divider" className="mb-12 lg:mb-14" />

              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="gallery-label text-ink-soft">
                    {copy.journal.fromTheGalleryEyebrow}
                  </p>
                  <h2
                    id="from-the-gallery-heading"
                    className="gallery-h2 mt-2 text-ink"
                  >
                    {copy.journal.fromTheGalleryHeading}
                  </h2>
                </div>

                <Link
                  href="/artworks"
                  className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-ink border-b border-hairline hover:border-vermilion hover:text-vermilion transition-colors self-start sm:self-auto whitespace-nowrap"
                >
                  <span>{copy.journal.browseAllArtworks}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-12">
                {galleryWorks.map((piece, idx) => (
                  <ArtworkCard
                    key={piece.slug}
                    artwork={piece}
                    index={idx}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Ending Section 2: "Continue reading" (Previous / Next typographic links) */}
          {(prevPost || nextPost) && (
            <section
              aria-labelledby="continue-reading-heading"
              className="mt-20 sm:mt-24 border-t border-hairline pt-12 sm:pt-14 no-print"
            >
              <div className="flex items-baseline justify-between gap-4 mb-8">
                <h2
                  id="continue-reading-heading"
                  className="gallery-label text-ink-soft"
                >
                  {copy.journal.continueReading}
                </h2>
                <Link
                  href="/journal"
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-xs font-medium uppercase tracking-[0.12em] text-ink-soft hover:text-vermilion transition-colors whitespace-nowrap"
                >
                  <span>{copy.journal.allStories}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                <div>
                  {prevPost && (
                    <Link
                      href={`/journal/${prevPost.slug}`}
                      className="group block border-t border-hairline pt-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion"
                    >
                      <span className="inline-flex items-center gap-2 gallery-label text-ink-soft group-hover:text-vermilion transition-colors">
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.journal.previousStory}</span>
                      </span>
                      <p className="mt-3 font-serif text-2xl sm:text-3xl font-light leading-snug text-ink group-hover:text-vermilion transition-colors">
                        {prevPost.title}
                      </p>
                      <p className="mt-2 gallery-label text-ink-soft tabular-nums">
                        {prevPost.category} ·{' '}
                        {copy.common.minRead(computePostReadingTime(prevPost))}
                      </p>
                    </Link>
                  )}
                </div>

                <div className="md:text-right">
                  {nextPost && (
                    <Link
                      href={`/journal/${nextPost.slug}`}
                      className="group block border-t border-hairline pt-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion"
                    >
                      <span className="inline-flex items-center gap-2 gallery-label text-ink-soft group-hover:text-vermilion transition-colors">
                        <span>{copy.journal.nextStory}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <p className="mt-3 font-serif text-2xl sm:text-3xl font-light leading-snug text-ink group-hover:text-vermilion transition-colors">
                        {nextPost.title}
                      </p>
                      <p className="mt-2 gallery-label text-ink-soft tabular-nums">
                        {nextPost.category} ·{' '}
                        {copy.common.minRead(computePostReadingTime(nextPost))}
                      </p>
                    </Link>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Ending Section 3: Closing Gallery Enquiry CTA */}
          <section
            aria-labelledby="story-enquiry-cta-heading"
            className="mt-16 sm:mt-20 rounded-[2px] border border-hairline bg-paper-deep/55 px-6 py-8 sm:px-10 sm:py-11 no-print"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-[54ch]">
                <p className="gallery-label text-vermilion">{post.category}</p>
                <h2
                  id="story-enquiry-cta-heading"
                  className="mt-2 font-serif text-2xl sm:text-3xl font-light leading-snug text-ink"
                >
                  {copy.journal.closingCtaHeading}
                </h2>
                <p className="mt-2 text-sm sm:text-[0.9375rem] leading-relaxed text-ink-soft">
                  Write to the gallery in Bhubaneswar for available scrolls,
                  dimensions, and natural-pigment details connected to this
                  essay.
                </p>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={(e) => handleEnquireTheme(e.currentTarget)}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-[2px] bg-vermilion text-paper text-sm font-medium tracking-[0.03em] hover:bg-ink active:translate-y-px transition-[color,background-color,transform] duration-200 cursor-pointer whitespace-nowrap"
                >
                  <span>{copy.journal.closingCtaButton}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>
        </div>
      </article>

      {/* Shared Dynamically Imported Lightbox */}
      {lightboxImages.length > 0 && (
        <ArtworkLightbox
          open={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          title={post.title}
          dimensionsLabel={activeLightboxEntry?.caption ?? post.category}
          seed={post.slug}
          images={lightboxImages}
          activeIndex={lightboxIndex}
          onSelectIndex={setLightboxIndex}
          returnFocusRef={lightboxReturnRef}
        />
      )}

      {/* Lazily mounted Slide-Over Enquiry Sheet */}
      {enquiryMounted && (
        <EnquireSheet
          open={enquiryState.open}
          onClose={() => setEnquiryState((prev) => ({ ...prev, open: false }))}
          artworkTitle={enquiryState.title}
          artworkDimensions={enquiryState.dimensions}
          artworkSlugs={enquiryState.slugs}
          defaultEnquiryType="Buy an artwork"
          returnFocusRef={enquiryReturnRef}
        />
      )}
    </>
  );
}
