import { Suspense } from 'react';
import type { Metadata } from 'next';
import { artworks } from '@/src/data/artworks';
import { categories } from '@/src/data/categories';
import { siteConfig } from '@/src/config/site';
import { ArtworksCatalog } from '@/src/components/art/ArtworksCatalog';

const ARTWORKS_DESC = `Browse traditional Patachitra cloth paintings at ${siteConfig.name}, Bhubaneswar — filter by theme, size and availability.`;

export const metadata: Metadata = {
  title: 'Artworks',
  description: ARTWORKS_DESC,
  alternates: {
    canonical: '/artworks',
  },
  openGraph: {
    title: `Artworks | ${siteConfig.name}`,
    description: ARTWORKS_DESC,
    type: 'website',
    url: '/artworks',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Artworks | ${siteConfig.name}`,
    description: ARTWORKS_DESC,
  },
};

export default function ArtworksPage() {
  return (
    <div className="pt-28 sm:pt-32 lg:pt-36">
      {/* Editorial page header */}
      <header className="gallery-container pb-10 lg:pb-14">
        <p className="gallery-label text-ink-soft">The collection</p>
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <h1 className="gallery-h1 lg:col-span-7 text-ink">
            Patachitra artworks
          </h1>
          <p className="lg:col-span-5 max-w-[44ch] text-ink-soft lg:justify-self-end">
            Each painting is shown uncropped on an archival mat with its medium,
            dimensions and story. Select any work to inspect it closely or
            enquire.
          </p>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="gallery-container py-16 text-sm text-ink-soft">
            Loading collection…
          </div>
        }
      >
        <ArtworksCatalog artworks={artworks} categories={categories} />
      </Suspense>
    </div>
  );
}
