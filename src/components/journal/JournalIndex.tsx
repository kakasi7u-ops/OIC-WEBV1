'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { JournalPost } from '@/src/data/posts';
import {
  computeReadingTimeMinutes,
  filterPostsByCategory,
  JOURNAL_CATEGORIES,
  type JournalCategory,
} from '@/src/lib/gallery';
import { ArtImage } from '@/src/components/art/ArtImage';
import { PataBorder } from '@/src/components/art/PataBorder';
import { cn } from '@/lib/utils';

type CategoryFilter = JournalCategory | 'All';

const FILTER_OPTIONS: readonly CategoryFilter[] = [
  'All',
  ...JOURNAL_CATEGORIES,
];

function parseJournalCategory(raw: string | null): CategoryFilter {
  if (!raw) return 'All';
  const match = JOURNAL_CATEGORIES.find(
    (cat) => cat.toLowerCase() === raw.trim().toLowerCase()
  );
  return match ?? 'All';
}

interface JournalIndexProps {
  posts: JournalPost[];
}

export function JournalIndex({ posts }: JournalIndexProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = parseJournalCategory(searchParams.get('category'));

  const filteredPosts = filterPostsByCategory(posts, activeCategory);
  const featuredPost = activeCategory === 'All' ? filteredPosts[0] : undefined;
  const gridPosts = featuredPost ? filteredPosts.slice(1) : filteredPosts;

  const handleSelectCategory = (category: CategoryFilter) => {
    const params = new URLSearchParams(searchParams.toString());
    if (category === 'All') {
      params.delete('category');
    } else {
      params.set('category', category);
    }
    const qs = params.toString();
    router.replace(qs ? `/journal?${qs}` : '/journal', { scroll: false });
  };

  return (
    <div>
      {/* Category chips + live count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-hairline">
        <div
          role="group"
          aria-label="Filter journal entries by topic"
          className="flex flex-wrap items-center gap-2"
        >
          {FILTER_OPTIONS.map((option) => {
            const isActive = option === activeCategory;
            return (
              <button
                key={option}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleSelectCategory(option)}
                className={cn(
                  'min-h-[44px] px-4 py-2 rounded-[2px] border text-xs font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap',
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

        <p
          role="status"
          aria-live="polite"
          className="gallery-label text-ink-soft tabular-nums"
        >
          {filteredPosts.length}{' '}
          {filteredPosts.length === 1 ? 'essay' : 'essays'}
        </p>
      </div>

      {/* Featured post (when showing All) */}
      {featuredPost && (
        <article className="py-12 lg:py-16 border-b border-hairline">
          <Link
            href={`/journal/${featuredPost.slug}`}
            className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
          >
            <div className="lg:col-span-7">
              <PataBorder variant="frame">
                <ArtImage
                  src={featuredPost.image.src}
                  alt={featuredPost.image.alt}
                  w={featuredPost.image.w}
                  h={featuredPost.image.h}
                  seed={featuredPost.slug}
                  dimensionsLabel="Featured essay"
                  priority
                  ambient
                />
              </PataBorder>
            </div>

            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.14em] text-ink-soft">
                <span>Featured</span>
                <span aria-hidden="true">·</span>
                <span>{featuredPost.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {computeReadingTimeMinutes(featuredPost.body)} min read
                </span>
              </div>

              <h2 className="mt-4 font-serif text-3xl sm:text-4xl font-light leading-[1.12] tracking-[-0.015em] text-ink group-hover:text-vermilion transition-colors">
                {featuredPost.title}
              </h2>

              <p className="mt-4 max-w-[52ch] text-ink-soft leading-[1.68]">
                {featuredPost.excerpt}
              </p>

              <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-ink border-b border-hairline pb-1 group-hover:border-vermilion group-hover:text-vermilion transition-colors">
                Read essay
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </Link>
        </article>
      )}

      {/* Editorial Grid */}
      {gridPosts.length > 0 && (
        <div className="pt-12 lg:pt-16 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-12">
          {gridPosts.map((post) => {
            const minutes = computeReadingTimeMinutes(post.body);
            return (
              <article
                key={post.slug}
                className="flex flex-col border-t border-hairline pt-6"
              >
                <Link
                  href={`/journal/${post.slug}`}
                  className="group flex flex-col flex-1"
                >
                  <ArtImage
                    src={post.image.src}
                    alt={post.image.alt}
                    w={post.image.w}
                    h={post.image.h}
                    seed={post.slug}
                    dimensionsLabel={post.category}
                    ambient
                  />

                  <div className="mt-5 flex items-center gap-3 gallery-label text-ink-soft">
                    <span>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{minutes} min read</span>
                  </div>

                  <h3 className="mt-3 font-serif text-2xl sm:text-[1.75rem] font-normal leading-snug text-ink group-hover:text-vermilion transition-colors">
                    {post.title}
                  </h3>

                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft max-w-[54ch]">
                    {post.excerpt}
                  </p>

                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-ink border-b border-hairline pb-1 self-start group-hover:border-vermilion group-hover:text-vermilion transition-colors">
                    Read essay
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
