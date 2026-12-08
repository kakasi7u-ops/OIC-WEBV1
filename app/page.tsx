import type { Metadata } from 'next';
import { siteConfig } from '@/src/config/site';
import { artworks } from '@/src/data/artworks';
import { categories } from '@/src/data/categories';
import { posts } from '@/src/data/posts';
import {
  buildArtGalleryJsonLd,
  getFeaturedArtworks,
} from '@/src/lib/gallery';
import { HeroSection } from '@/src/components/sections/HeroSection';
import { StatementSection } from '@/src/components/sections/StatementSection';
import { FeaturedWorksSection } from '@/src/components/sections/FeaturedWorksSection';
import { CategoriesSection } from '@/src/components/sections/CategoriesSection';
import { CraftProcessSection } from '@/src/components/sections/CraftProcessSection';
import { CommissionsBand } from '@/src/components/sections/CommissionsBand';
import { LatestJournalSection } from '@/src/components/sections/LatestJournalSection';
import { VisitSection } from '@/src/components/sections/VisitSection';

const HOME_TITLE = `${siteConfig.name} — Traditional Patachitra Gallery`;
const HOME_DESCRIPTION = `${siteConfig.name} is a Bhubaneswar gallery of traditional Patachitra cloth paintings from Odisha, painted with natural and mineral pigments.`;

export const metadata: Metadata = {
  title: {
    absolute: HOME_TITLE,
  },
  description: HOME_DESCRIPTION,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    type: 'website',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
};

export default function HomePage() {
  const featuredList = getFeaturedArtworks(artworks);
  const heroArtwork = featuredList[0] ?? artworks[0];
  const gridArtworks = featuredList.slice(1, 5);
  const galleryJsonLd = buildArtGalleryJsonLd(siteConfig);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(galleryJsonLd) }}
      />
      <HeroSection artwork={heroArtwork} />
      <StatementSection />
      <FeaturedWorksSection artworks={gridArtworks} />
      <CategoriesSection categories={categories} artworks={artworks} />
      <CraftProcessSection />
      <CommissionsBand />
      <LatestJournalSection posts={posts} />
      <VisitSection />
    </>
  );
}
