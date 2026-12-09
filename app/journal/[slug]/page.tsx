import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { siteConfig } from '@/src/config/site';
import { posts } from '@/src/data/posts';
import { buildArticleJsonLd, getPostBySlug } from '@/src/lib/gallery';
import { computePostReadingTime } from '@/src/lib/journal';
import { JournalArticleView } from '@/src/components/journal/JournalArticleView';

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

  const readingMinutes = computePostReadingTime(post);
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

      <JournalArticleView
        post={post}
        allPosts={posts}
        readingMinutes={readingMinutes}
        pageUrl={pageUrl}
      />
    </>
  );
}
