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
    <section className="pt-28 sm:pt-36 pb-20 sm:pb-28 bg-paper">
      <div className="gallery-container">
        <Suspense fallback={<JournalLoadingSkeleton />}>
          <JournalIndex posts={posts} />
        </Suspense>
      </div>
    </section>
  );
}
