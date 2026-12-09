import { Suspense } from 'react';
import type { Metadata } from 'next';
import { artworks } from '@/src/data/artworks';
import { categories } from '@/src/data/categories';
import { siteConfig } from '@/src/config/site';
import { routeSeo } from '@/src/config/seo';
import { ArtworksCatalog } from '@/src/components/art/ArtworksCatalog';
import { CatalogLoadingSkeleton } from '@/src/components/ui/PaperSkeleton';

export const metadata: Metadata = {
  title: routeSeo.artworks.title,
  description: routeSeo.artworks.description,
  alternates: {
    canonical: routeSeo.artworks.canonical,
  },
  openGraph: {
    title: `${routeSeo.artworks.title} | ${siteConfig.name}`,
    description: routeSeo.artworks.description,
    type: 'website',
    url: routeSeo.artworks.canonical,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${routeSeo.artworks.title} | ${siteConfig.name}`,
    description: routeSeo.artworks.description,
  },
};

export default function ArtworksPage() {
  return (
    <div className="pt-28 sm:pt-32 lg:pt-36">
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

      <Suspense fallback={<CatalogLoadingSkeleton />}>
        <ArtworksCatalog artworks={artworks} categories={categories} />
      </Suspense>
    </div>
  );
}
