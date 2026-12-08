import { Suspense } from 'react';
import type { Metadata } from 'next';
import { siteConfig } from '@/src/config/site';
import { posts } from '@/src/data/posts';
import { JournalIndex } from '@/src/components/journal/JournalIndex';

const JOURNAL_DESC = `Notes on Patachitra tradition, natural pigment craft, and collecting cloth paintings from ${siteConfig.name} in Bhubaneswar.`;

export const metadata: Metadata = {
  title: 'Journal',
  description: JOURNAL_DESC,
  alternates: {
    canonical: '/journal',
  },
  openGraph: {
    title: `Journal | ${siteConfig.name}`,
    description: JOURNAL_DESC,
    type: 'website',
    url: '/journal',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Journal | ${siteConfig.name}`,
    description: JOURNAL_DESC,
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

          <Suspense
            fallback={
              <div className="py-12 border-t border-hairline text-sm text-ink-soft">
                Loading journal entries…
              </div>
            }
          >
            <JournalIndex posts={posts} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
