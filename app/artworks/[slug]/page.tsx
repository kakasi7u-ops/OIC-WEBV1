import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { artworks } from '@/src/data/artworks';
import { categories } from '@/src/data/categories';
import { siteConfig } from '@/src/config/site';
import {
  buildVisualArtworkJsonLd,
  formatDimensionsCm,
  getArtworkBySlug,
  getRelatedArtworks,
} from '@/src/lib/gallery';
import { ArtworkDetailView } from '@/src/components/art/ArtworkDetailView';

interface ArtworkPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return artworks.map((piece) => ({ slug: piece.slug }));
}

export async function generateMetadata({
  params,
}: ArtworkPageProps): Promise<Metadata> {
  const { slug } = await params;
  const artwork = getArtworkBySlug(artworks, slug);

  if (!artwork) {
    return {
      title: 'Artwork not found',
    };
  }

  const dimensions = formatDimensionsCm(artwork.dimensionsCm);
  const description = `${artwork.title} — ${artwork.medium} (${dimensions}). ${artwork.story}`;
  const canonicalPath = `/artworks/${artwork.slug}`;

  return {
    title: artwork.title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${artwork.title} | ${siteConfig.name}`,
      description,
      type: 'article',
      url: canonicalPath,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${artwork.title} | ${siteConfig.name}`,
      description,
    },
  };
}

export default async function ArtworkDetailPage({ params }: ArtworkPageProps) {
  const { slug } = await params;
  const artwork = getArtworkBySlug(artworks, slug);

  if (!artwork) {
    notFound();
  }

  const category =
    categories.find((c) => c.slug === artwork.category) ?? categories[0];
  const relatedArtworks = getRelatedArtworks(artworks, artwork);
  const pageUrl = siteConfig.siteUrl
    ? `${siteConfig.siteUrl.replace(/\/$/, '')}/artworks/${artwork.slug}`
    : null;
  const jsonLd = buildVisualArtworkJsonLd(artwork, siteConfig, pageUrl);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <ArtworkDetailView
        artwork={artwork}
        category={category}
        relatedArtworks={relatedArtworks}
      />
    </>
  );
}
