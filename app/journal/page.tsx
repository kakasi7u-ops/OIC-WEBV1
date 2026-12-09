import { Suspense } from 'react';
import type { Metadata } from 'next';
import { siteConfig } from '@/src/config/site';
import { routeSeo } from '@/src/config/seo';
import { posts } from '@/src/data/posts';
import { JournalIndex } from '@/src/components/journal/JournalIndex';
import { JournalLoadingSkeleton } from '@/src/components/ui/PaperSkeleton';

export const metadata: Metadata = {
  title: routeSeo.journal.title,
  description: routeSeo.journal.description,
  alternates: {
    canonical: routeSeo.journal.canonical,
  },
  openGraph: {
    title: `${routeSeo.journal.title} | ${siteConfig.name}`,
    description: routeSeo.journal.description,
    type: 'website',
    url: routeSeo.journal.canonical,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${routeSeo.journal.title} | ${siteConfig.name}`,
    description: routeSeo.journal.description,
  },
};

export default function JournalPage() {
  return (
    <>
      <section className="pt-28 sm:pt-36 pb-20 sm:pb-28 bg-paper">
        <div className="gallery-container">
          <div className="max-w-[54ch] mb-12 lg:mb-16">
            <p className="gallery-label text-ink-soft">Journal</p>
            <h1 className="gallery-h1 mt-4 text-ink">
              Notes on cloth, colour and collecting
            </h1>
            <p className="mt-5 text-ink-soft leading-[1.68]">
              Short guides to Odisha’s scroll painting tradition, how each piece
              is made, and how to choose a painting for your space.
            </p>
          </div>

          <Suspense fallback={<JournalLoadingSkeleton />}>
            <JournalIndex posts={posts} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
