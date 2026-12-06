import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { siteConfig } from '@/src/config/site';
import { posts } from '@/src/data/posts';
import {
  buildArticleJsonLd,
  computeReadingTimeMinutes,
  getPostBySlug,
  getRelatedPosts,
} from '@/src/lib/gallery';
import { ArtImage } from '@/src/components/art/ArtImage';
import { PataBorder } from '@/src/components/art/PataBorder';
import { JournalShareBar } from '@/src/components/journal/JournalShareBar';
import { ClosingStrip } from '@/src/components/sections/ClosingStrip';

interface JournalPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: JournalPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(posts, slug);
  if (!post) {
    return { title: 'Essay not found' };
  }

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: `${post.title} | ${siteConfig.name}`,
      description: post.excerpt,
      type: 'article',
    },
  };
}

export default async function JournalPostPage({
  params,
}: JournalPostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(posts, slug);

  if (!post) {
    notFound();
  }

  const readingMinutes = computeReadingTimeMinutes(post.body);
  const paragraphs = post.body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const related = getRelatedPosts(posts, post);
  const pageUrl = siteConfig.siteUrl
    ? `${siteConfig.siteUrl.replace(/\/$/, '')}/journal/${post.slug}`
    : null;
  const articleJsonLd = buildArticleJsonLd(post, siteConfig, pageUrl);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <article className="pt-28 sm:pt-36 pb-20 sm:pb-28 bg-paper">
        <div className="gallery-container">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-10">
            <Link
              href="/journal"
              className="inline-flex items-center gap-2 min-h-[44px] text-sm text-ink-soft hover:text-vermilion transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>All journal essays</span>
            </Link>
          </nav>

          {/* Header */}
          <header className="max-w-[65ch]">
            <div className="flex flex-wrap items-center gap-3 gallery-label text-ink-soft">
              <span>{post.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{readingMinutes} min read</span>
            </div>

            <h1 className="gallery-h1 mt-4 text-ink">{post.title}</h1>

            <p className="mt-6 font-serif text-xl sm:text-2xl font-light leading-[1.45] text-ink-soft">
              {post.excerpt}
            </p>
          </header>

          {/* Lead Image */}
          <div className="mt-10 sm:mt-14 max-w-[960px]">
            <PataBorder variant="frame">
              <ArtImage
                src={post.image.src}
                alt={post.image.alt}
                w={post.image.w}
                h={post.image.h}
                seed={post.slug}
                dimensionsLabel={post.category}
                priority
                ambient
              />
            </PataBorder>
          </div>

          {/* 65ch Measure Brand-Styled Prose */}
          <div className="mt-12 sm:mt-16 max-w-[65ch] space-y-6 text-[1.0625rem] sm:text-[1.125rem] leading-[1.78] text-ink">
            {paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className={
                  index === 0
                    ? 'first-letter:font-serif first-letter:text-5xl first-letter:font-light first-letter:leading-none first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-vermilion'
                    : undefined
                }
              >
                {paragraph}
              </p>
            ))}
          </div>

          {/* Share Bar */}
          <div className="mt-14 max-w-[65ch]">
            <JournalShareBar title={post.title} slug={post.slug} />
          </div>

          {/* Related Posts */}
          {related.length > 0 && (
            <section
              aria-labelledby="related-posts-heading"
              className="mt-20 sm:mt-24"
            >
              <PataBorder variant="divider" className="mb-12 lg:mb-14" />

              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="gallery-label text-ink-soft">Continue reading</p>
                  <h2
                    id="related-posts-heading"
                    className="gallery-h2 mt-2 text-ink"
                  >
                    More from the journal
                  </h2>
                </div>

                <Link
                  href="/journal"
                  className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-ink border-b border-hairline hover:border-vermilion hover:text-vermilion transition-colors self-start sm:self-auto whitespace-nowrap"
                >
                  All essays
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-10">
                {related.map((item) => (
                  <article
                    key={item.slug}
                    className="border-t border-hairline pt-6"
                  >
                    <Link
                      href={`/journal/${item.slug}`}
                      className="group block"
                    >
                      <div className="flex items-center gap-3 gallery-label text-ink-soft">
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {computeReadingTimeMinutes(item.body)} min read
                        </span>
                      </div>
                      <h3 className="mt-3 font-serif text-2xl font-normal text-ink group-hover:text-vermilion transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-[0.9375rem] text-ink-soft leading-relaxed max-w-[52ch]">
                        {item.excerpt}
                      </p>
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>

      <ClosingStrip />
    </>
  );
}
