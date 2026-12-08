import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { artworks } from '@/src/data/artworks';
import { getCategoryBySlug } from '@/src/data/categories';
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
  const rawDescription = `${artwork.title} (${dimensions}) — ${artwork.medium}. ${artwork.story}`;
  const description =
    rawDescription.length > 155
      ? `${rawDescription.slice(0, 152).trimEnd()}…`
      : rawDescription;
  const primaryImage = artwork.images.find((img) => Boolean(img.src));

  return {
    title: artwork.title,
    description,
    alternates: {
      canonical: `/artworks/${artwork.slug}`,
    },
    openGraph: {
      title: `${artwork.title} | ${siteConfig.name}`,
      description,
      type: 'website',
      url: `/artworks/${artwork.slug}`,
      ...(primaryImage?.src
        ? {
            images: [
              {
                url: primaryImage.src,
                width: primaryImage.w,
                height: primaryImage.h,
                alt: primaryImage.alt,
              },
            ],
          }
        : {}),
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

  const category = getCategoryBySlug(artwork.category);
  const relatedArtworks = getRelatedArtworks(artworks, artwork);
  const pageUrl = siteConfig.siteUrl
    ? `${siteConfig.siteUrl.replace(/\/$/, '')}/artworks/${artwork.slug}`
    : null;
  const artworkJsonLd = buildVisualArtworkJsonLd(artwork, siteConfig, pageUrl);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(artworkJsonLd).replace(/</g, '\\u003c'),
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
