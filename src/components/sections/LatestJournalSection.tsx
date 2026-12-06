import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { JournalPost } from '@/src/data/posts';
import { computeReadingTimeMinutes } from '@/src/lib/gallery';
import { ArtImage } from '@/src/components/art/ArtImage';

interface LatestJournalSectionProps {
  posts: JournalPost[];
}

export function LatestJournalSection({ posts }: LatestJournalSectionProps) {
  const [leadPost, ...secondaryPosts] = posts.slice(0, 3);
  if (!leadPost) return null;

  return (
    <section
      aria-labelledby="journal-heading"
      className="gallery-section bg-paper"
    >
      <div className="gallery-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 lg:mb-16">
          <div>
            <p className="gallery-label text-ink-soft">Journal</p>
            <h2 id="journal-heading" className="gallery-h2 mt-3 text-ink">
              Notes on the tradition
            </h2>
          </div>

          <Link
            href="/journal"
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-ink border-b border-hairline hover:border-vermilion hover:text-vermilion transition-colors self-start sm:self-auto whitespace-nowrap shrink-0"
          >
            All essays
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Asymmetric 2-tier editorial layout (Lead 6 cols + 2 stacked secondary rows) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Lead essay */}
          <article className="lg:col-span-6 group">
            <Link href={`/journal/${leadPost.slug}`} className="block">
              <div className="border border-hairline p-1.5 bg-paper">
                <ArtImage
                  src={leadPost.image.src}
                  alt={leadPost.image.alt}
                  w={leadPost.image.w}
                  h={leadPost.image.h}
                  seed={leadPost.slug}
                  ambient
                />
              </div>

              <div className="mt-5 flex items-center gap-2 text-xs text-ink-soft">
                <span className="uppercase tracking-[0.14em] font-medium">
                  {leadPost.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{computeReadingTimeMinutes(leadPost.body)} min read</span>
              </div>

              <h3 className="mt-3 font-serif text-2xl sm:text-3xl font-light text-ink group-hover:text-vermilion transition-colors duration-300">
                {leadPost.title}
              </h3>

              <p className="mt-3 max-w-[52ch] text-[0.9375rem] leading-relaxed text-ink-soft">
                {leadPost.excerpt}
              </p>

              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink group-hover:text-vermilion transition-colors">
                Read note
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          </article>

          {/* Secondary essays stacked with hairline separation */}
          <div className="lg:col-span-6 border-t border-hairline divide-y divide-hairline">
            {secondaryPosts.map((post) => (
              <article key={post.slug} className="group py-8 first:pt-7 last:pb-0">
                <Link href={`/journal/${post.slug}`} className="block">
                  <div className="flex items-center gap-2 text-xs text-ink-soft">
                    <span className="uppercase tracking-[0.14em] font-medium">
                      {post.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{computeReadingTimeMinutes(post.body)} min read</span>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between gap-4">
                    <h3 className="font-serif text-2xl font-light text-ink group-hover:text-vermilion transition-colors duration-300">
                      {post.title}
                    </h3>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-5 w-5 shrink-0 text-ink-soft group-hover:text-vermilion transition-colors"
                    />
                  </div>

                  <p className="mt-3 max-w-[54ch] text-[0.9375rem] leading-relaxed text-ink-soft">
                    {post.excerpt}
                  </p>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
