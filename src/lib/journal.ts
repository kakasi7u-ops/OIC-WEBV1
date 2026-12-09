import type { Artwork, ArtworkImage } from '@/src/data/artworks';
import type { CategorySlug } from '@/src/data/categories';
import type { JournalBlock, JournalCategory, JournalPost } from '@/src/data/posts';
import { countWords } from './gallery';

export type JournalViewMode = 'grid' | 'index';

export interface JournalFilterState {
  category: JournalCategory | 'All';
  view: JournalViewMode;
  q: string;
}

export interface TocHeading {
  id: string;
  level: 2 | 3;
  text: string;
}

export interface PostLightboxEntry {
  key: string;
  image: ArtworkImage;
  caption?: string;
}

export const JOURNAL_CATEGORIES_LIST: readonly JournalCategory[] = [
  'Tradition',
  'Craft',
  'Collecting',
] as const;

export const DEFAULT_JOURNAL_FILTER_STATE: JournalFilterState = {
  category: 'All',
  view: 'grid',
  q: '',
};

/**
 * Extracts readable text from a single editorial block for reading-time
 * calculation and full-text index search.
 */
export function extractBlockText(block: JournalBlock): string {
  switch (block.type) {
    case 'paragraph':
      return block.text;
    case 'heading':
      return block.text;
    case 'quote':
      return block.attribution
        ? `${block.text} ${block.attribution}`
        : block.text;
    case 'list':
      return block.items.join(' ');
    case 'markdown':
      return block.content
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[#*_`>~-]/g, ' ');
    case 'image':
      return block.caption ?? '';
    case 'imagePair':
      return block.caption ?? '';
    case 'artwork':
    case 'divider':
      return '';
  }
}

/**
 * Computes the complete prose text of a JournalPost from its blocks
 * (falling back to body if blocks is empty).
 */
export function extractPostText(
  post: Pick<JournalPost, 'blocks' | 'body'>
): string {
  if (post.blocks && post.blocks.length > 0) {
    return post.blocks
      .map(extractBlockText)
      .map((s) => s.trim())
      .filter(Boolean)
      .join('\n\n');
  }
  return post.body ?? '';
}

/**
 * Computes reading time in minutes (200 wpm, minimum 1 min) from text blocks.
 */
export function computePostReadingTime(
  post: Pick<JournalPost, 'blocks' | 'body'>
): number {
  const words = countWords(extractPostText(post));
  return Math.max(1, Math.ceil(words / 200));
}

export function slugifyHeading(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'section';
}

/**
 * Auto-generates deduplicated TOC items from h2/h3 heading blocks.
 */
export function extractPostHeadings(blocks: JournalBlock[]): TocHeading[] {
  const used = new Map<string, number>();
  const headings: TocHeading[] = [];

  for (const block of blocks) {
    if (block.type !== 'heading') continue;
    const rawId = block.id ? slugifyHeading(block.id) : slugifyHeading(block.text);
    const seenCount = used.get(rawId) ?? 0;
    used.set(rawId, seenCount + 1);
    const id = seenCount === 0 ? rawId : `${rawId}-${seenCount + 1}`;
    headings.push({
      id,
      level: block.level,
      text: block.text,
    });
  }

  return headings;
}

/**
 * Collects every clickable editorial image in a post (hero, image, imagePair)
 * in document order so clicking any image opens the shared ArtworkLightbox at
 * the exact matching index.
 */
export function collectPostLightboxImages(
  post: Pick<JournalPost, 'heroImage' | 'blocks'>
): PostLightboxEntry[] {
  const entries: PostLightboxEntry[] = [];

  if (post.heroImage) {
    entries.push({
      key: 'hero',
      image: {
        src: post.heroImage.src,
        alt: post.heroImage.alt,
        w: post.heroImage.w,
        h: post.heroImage.h,
      },
      caption: post.heroImage.caption,
    });
  }

  post.blocks.forEach((block, blockIdx) => {
    if (block.type === 'image') {
      entries.push({
        key: `block-${blockIdx}`,
        image: {
          src: block.src,
          alt: block.alt,
          w: block.w,
          h: block.h,
        },
        caption: block.caption,
      });
    } else if (block.type === 'imagePair') {
      block.images.forEach((img, pairIdx) => {
        entries.push({
          key: `block-${blockIdx}-${pairIdx}`,
          image: {
            src: img.src,
            alt: img.alt,
            w: img.w,
            h: img.h,
          },
          caption: img.caption ?? block.caption,
        });
      });
    }
  });

  return entries;
}

export function formatPublishedDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function parseJournalSearchParams(
  input:
    | URLSearchParams
    | Record<string, string | string[] | undefined>
    | undefined
): JournalFilterState {
  if (!input) return { ...DEFAULT_JOURNAL_FILTER_STATE };

  const read = (key: string): string | undefined => {
    if (input instanceof URLSearchParams) {
      return input.get(key) ?? undefined;
    }
    const raw = input[key];
    return Array.isArray(raw) ? raw[0] : raw;
  };

  const rawCategory = read('category')?.trim();
  const matchedCategory = rawCategory
    ? JOURNAL_CATEGORIES_LIST.find(
        (c) => c.toLowerCase() === rawCategory.toLowerCase()
      )
    : undefined;

  const rawView = read('view')?.trim().toLowerCase();
  const view: JournalViewMode = rawView === 'index' ? 'index' : 'grid';

  const q = (read('q') ?? '').trim().slice(0, 120);

  return {
    category: matchedCategory ?? 'All',
    view,
    q,
  };
}

export function serializeJournalSearchParams(state: JournalFilterState): string {
  const params = new URLSearchParams();
  if (state.category !== 'All') params.set('category', state.category);
  if (state.view !== 'grid') params.set('view', state.view);
  if (state.q.trim()) params.set('q', state.q.trim());
  return params.toString();
}

export function filterJournalPosts(
  all: JournalPost[],
  state: Pick<JournalFilterState, 'category' | 'q'>
): JournalPost[] {
  const query = state.q.trim().toLowerCase();

  return all.filter((post) => {
    if (state.category !== 'All' && post.category !== state.category) {
      return false;
    }
    if (!query) return true;

    const haystack = [
      post.title,
      post.dek,
      post.category,
      post.author ?? '',
      extractPostText(post),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(query);
  });
}

export function getJournalCategoryCounts(
  all: JournalPost[]
): Record<JournalCategory | 'All', number> {
  const counts: Record<JournalCategory | 'All', number> = {
    All: all.length,
    Tradition: 0,
    Craft: 0,
    Collecting: 0,
  };
  for (const post of all) {
    counts[post.category] += 1;
  }
  return counts;
}

export function getAdjacentPosts(
  all: JournalPost[],
  slug: string
): { prev: JournalPost | null; next: JournalPost | null } {
  const idx = all.findIndex((p) => p.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? all[idx - 1] : null,
    next: idx < all.length - 1 ? all[idx + 1] : null,
  };
}

const JOURNAL_CATEGORY_TO_ARTWORK_THEMES: Record<
  JournalCategory,
  CategorySlug[]
> = {
  Tradition: ['jagannath-trinity', 'ramayana-epics', 'krishna-leela'],
  Craft: ['dashavatara', 'jagannath-trinity', 'folk-village-life'],
  Collecting: ['tree-of-life', 'krishna-leela', 'ramayana-epics'],
};

/**
 * Selects up to `limit` artworks for the "From the gallery" closing shelf:
 * prioritizes explicitly referenced `artworkSlugs`, then artworks from the
 * essay's thematic categories, without duplicates.
 */
export function getGalleryArtworksForPost(
  post: Pick<JournalPost, 'category' | 'artworkSlugs'>,
  allArtworks: Artwork[],
  limit = 3
): Artwork[] {
  const bySlug = new Map(allArtworks.map((a) => [a.slug, a]));
  const picked: Artwork[] = [];
  const seen = new Set<string>();

  const pushUnique = (piece: Artwork | undefined) => {
    if (!piece || seen.has(piece.slug) || picked.length >= limit) return;
    seen.add(piece.slug);
    picked.push(piece);
  };

  for (const slug of post.artworkSlugs) {
    pushUnique(bySlug.get(slug));
  }

  const preferredCategories = JOURNAL_CATEGORY_TO_ARTWORK_THEMES[post.category];
  for (const cat of preferredCategories) {
    for (const piece of allArtworks) {
      if (piece.category === cat) pushUnique(piece);
    }
  }

  for (const piece of allArtworks) {
    pushUnique(piece);
  }

  return picked;
}

/**
 * Splits an opening paragraph into a tracked uppercase lead-in phrase (first
 * 3-4 words) and the remainder of the paragraph — no drop cap.
 */
export function splitOpeningLeadIn(text: string): {
  leadPhrase: string;
  rest: string;
} {
  const words = text.trim().split(/\s+/);
  if (words.length <= 4) {
    return { leadPhrase: text.trim(), rest: '' };
  }
  const splitAt = words.slice(0, 3).join(' ').length < 14 ? 4 : 3;
  return {
    leadPhrase: words.slice(0, splitAt).join(' '),
    rest: words.slice(splitAt).join(' '),
  };
}
