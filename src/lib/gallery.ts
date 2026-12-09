import type { Artwork, ArtworkStatus } from '@/src/data/artworks';
import { categories, type CategorySlug } from '@/src/data/categories';
import type { JournalPost } from '@/src/data/posts';
import { copy } from '@/src/config/copy';
import type { SiteConfig } from '@/src/config/site';

export type SizeBucket = 'small' | 'medium' | 'large';
export type ArtworkSort = 'featured' | 'newest';

export interface ArtworkFilterState {
  category: CategorySlug | 'all';
  status: ArtworkStatus | 'all';
  size: SizeBucket | 'all';
  sort: ArtworkSort;
}

export const DEFAULT_ARTWORK_FILTERS: ArtworkFilterState = {
  category: 'all',
  status: 'all',
  size: 'all',
  sort: 'featured',
};

const VALID_CATEGORY_SLUGS = new Set<string>(categories.map((c) => c.slug));
const VALID_STATUSES = new Set<string>(['available', 'reserved', 'sold']);
const VALID_SIZES = new Set<string>(['small', 'medium', 'large']);
const VALID_SORTS = new Set<string>(['featured', 'newest']);

export function formatDimensionsCm(dimensions: {
  width: number;
  height: number;
}): string {
  return `${dimensions.width} × ${dimensions.height} cm`;
}

export function formatPrice(price: number | null): string {
  if (price === null) {
    return copy.common.priceOnRequest;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

export function getSizeBucket(dimensions: {
  width: number;
  height: number;
}): SizeBucket {
  const longest = Math.max(dimensions.width, dimensions.height);
  if (longest <= 55) return 'small';
  if (longest <= 90) return 'medium';
  return 'large';
}

export function getSizeLabel(bucket: SizeBucket): string {
  switch (bucket) {
    case 'small':
      return 'Small (up to 55 cm)';
    case 'medium':
      return 'Medium (56–90 cm)';
    case 'large':
      return 'Large (over 90 cm)';
  }
}

export function parseArtworkFilters(
  input:
    | URLSearchParams
    | Record<string, string | string[] | undefined>
    | undefined
): ArtworkFilterState {
  if (!input) return { ...DEFAULT_ARTWORK_FILTERS };

  const read = (key: string): string | undefined => {
    if (input instanceof URLSearchParams) {
      return input.get(key) ?? undefined;
    }
    const raw = input[key];
    return Array.isArray(raw) ? raw[0] : raw;
  };

  const rawCategory = read('category');
  const rawStatus = read('status');
  const rawSize = read('size');
  const rawSort = read('sort');

  return {
    category:
      rawCategory && VALID_CATEGORY_SLUGS.has(rawCategory)
        ? (rawCategory as CategorySlug)
        : 'all',
    status:
      rawStatus && VALID_STATUSES.has(rawStatus)
        ? (rawStatus as ArtworkStatus)
        : 'all',
    size:
      rawSize && VALID_SIZES.has(rawSize) ? (rawSize as SizeBucket) : 'all',
    sort:
      rawSort && VALID_SORTS.has(rawSort)
        ? (rawSort as ArtworkSort)
        : 'featured',
  };
}

export function serializeArtworkFilters(filters: ArtworkFilterState): string {
  const params = new URLSearchParams();
  if (filters.category !== 'all') params.set('category', filters.category);
  if (filters.status !== 'all') params.set('status', filters.status);
  if (filters.size !== 'all') params.set('size', filters.size);
  if (filters.sort !== 'featured') params.set('sort', filters.sort);
  return params.toString();
}

export function hasActiveArtworkFilters(filters: ArtworkFilterState): boolean {
  return (
    filters.category !== 'all' ||
    filters.status !== 'all' ||
    filters.size !== 'all'
  );
}

export function filterAndSortArtworks(
  all: Artwork[],
  filters: ArtworkFilterState
): Artwork[] {
  const filtered = all.filter((piece) => {
    if (filters.category !== 'all' && piece.category !== filters.category) {
      return false;
    }
    if (filters.status !== 'all' && piece.status !== filters.status) {
      return false;
    }
    if (
      filters.size !== 'all' &&
      getSizeBucket(piece.dimensionsCm) !== filters.size
    ) {
      return false;
    }
    return true;
  });

  if (filters.sort === 'newest') {
    return [...filtered].reverse().sort((a, b) => {
      const yearA = a.year ?? 0;
      const yearB = b.year ?? 0;
      return yearB - yearA;
    });
  }

  return [...filtered].sort((a, b) => Number(b.featured) - Number(a.featured));
}

export function getArtworkBySlug(
  all: Artwork[],
  slug: string
): Artwork | undefined {
  return all.find((item) => item.slug === slug);
}

export function getRelatedArtworks(
  all: Artwork[],
  artwork: Artwork
): Artwork[] {
  return all.filter(
    (item) => item.category === artwork.category && item.slug !== artwork.slug
  );
}

export function computeReadingTimeMinutes(text: string): number {
  const words = countWords(text);
  return Math.max(1, Math.ceil(words / 200));
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function buildWhatsAppUrl(
  whatsappNumber: string | null,
  message: string
): string | null {
  if (!whatsappNumber) return null;
  const digits = whatsappNumber.replace(/\D/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function getAspectClass(w: number, h: number): string {
  if (w <= 0 || h <= 0) return 'aspect-[4/3]';
  const ratio = w / h;
  if (ratio >= 1.8) return 'aspect-[2/1]';
  if (ratio >= 1.35) return 'aspect-[3/2]';
  if (ratio >= 1.1) return 'aspect-[4/3]';
  if (ratio >= 0.9) return 'aspect-square';
  if (ratio >= 0.7) return 'aspect-[3/4]';
  return 'aspect-[2/3]';
}

export function getFeaturedArtworks(all: Artwork[]): Artwork[] {
  return all.filter((item) => item.featured);
}

export function getRepresentativeArtworkForCategory(
  all: Artwork[],
  categorySlug: Artwork['category']
): Artwork | undefined {
  return (
    all.find((a) => a.category === categorySlug && a.featured) ??
    all.find((a) => a.category === categorySlug)
  );
}

export function hasAnySocial(socials: SiteConfig['socials']): boolean {
  return Boolean(socials.instagram || socials.facebook || socials.youtube);
}

export function buildArtGalleryJsonLd(
  site: SiteConfig
): Record<string, unknown> {
  const sameAs = [
    site.socials.instagram,
    site.socials.facebook,
    site.socials.youtube,
  ].filter((url): url is string => Boolean(url));

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ArtGallery',
    name: site.name,
    description: site.description,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bhubaneswar',
      addressRegion: 'Odisha',
      addressCountry: 'IN',
      ...(site.address ? { streetAddress: site.address } : {}),
    },
  };

  if (site.siteUrl) data.url = site.siteUrl;
  if (site.phone) data.telephone = site.phone;
  if (site.email) data.email = site.email;
  if (site.hours) data.openingHours = site.hours;
  if (site.mapsUrl) data.hasMap = site.mapsUrl;
  if (sameAs.length > 0) data.sameAs = sameAs;

  return data;
}

export function buildVisualArtworkJsonLd(
  artwork: Artwork,
  site: SiteConfig,
  pageUrl?: string | null
): Record<string, unknown> {
  const primaryImage = artwork.images.find((img) => Boolean(img.src));

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'VisualArtwork',
    name: artwork.title,
    description: artwork.story,
    artform: 'Patachitra',
    artMedium: artwork.medium,
    width: {
      '@type': 'Distance',
      name: `${artwork.dimensionsCm.width} cm`,
    },
    height: {
      '@type': 'Distance',
      name: `${artwork.dimensionsCm.height} cm`,
    },
  };

  if (pageUrl) {
    data.url = pageUrl;
  }

  if (artwork.artist) {
    data.creator = {
      '@type': 'Person',
      name: artwork.artist,
    };
  }

  if (artwork.year) {
    data.dateCreated = String(artwork.year);
  }

  if (primaryImage?.src) {
    data.image = primaryImage.src;
  }

  // Strictly include offers ONLY when price !== null
  if (artwork.price !== null) {
    const availabilityMap: Record<ArtworkStatus, string> = {
      available: 'https://schema.org/InStock',
      reserved: 'https://schema.org/LimitedAvailability',
      sold: 'https://schema.org/SoldOut',
    };

    data.offers = {
      '@type': 'Offer',
      price: artwork.price,
      priceCurrency: 'INR',
      availability: availabilityMap[artwork.status],
      seller: {
        '@type': 'ArtGallery',
        name: site.name,
      },
    };
  }

  return data;
}

export const JOURNAL_CATEGORIES = ['Tradition', 'Craft', 'Collecting'] as const;
export type JournalCategory = JournalPost['category'];

export function getPostBySlug(
  all: JournalPost[],
  slug: string
): JournalPost | undefined {
  return all.find((post) => post.slug === slug);
}

export function filterPostsByCategory(
  all: JournalPost[],
  category: JournalCategory | 'All'
): JournalPost[] {
  if (category === 'All') return all;
  return all.filter((post) => post.category === category);
}

export function getRelatedPosts(
  all: JournalPost[],
  current: JournalPost
): JournalPost[] {
  const others = all.filter((post) => post.slug !== current.slug);
  // Prefer same category first, then preserve order
  return [...others].sort(
    (a, b) =>
      Number(b.category === current.category) -
      Number(a.category === current.category)
  );
}

export function buildArticleJsonLd(
  post: JournalPost,
  site: SiteConfig,
  pageUrl?: string | null
): Record<string, unknown> {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    articleSection: post.category,
    wordCount: countWords(post.body),
    inLanguage: 'en',
    author: {
      '@type': 'Organization',
      name: site.name,
    },
    publisher: {
      '@type': 'Organization',
      name: site.name,
    },
  };

  if (pageUrl) {
    data.mainEntityOfPage = {
      '@type': 'WebPage',
      '@id': pageUrl,
    };
  }

  if (post.image.src) {
    data.image = post.image.src;
  }

  return data;
}

export function isSafeHttpsUrl(value: string | null | undefined): value is string {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

