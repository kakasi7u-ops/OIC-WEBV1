import test from 'node:test';
import assert from 'node:assert/strict';
import { posts, type JournalBlock, type JournalPost } from '../data/posts';
import { artworks } from '../data/artworks';
import {
  collectPostLightboxImages,
  computePostReadingTime,
  extractPostHeadings,
  extractPostText,
  filterJournalPosts,
  formatPublishedDate,
  getAdjacentPosts,
  getGalleryArtworksForPost,
  getJournalCategoryCounts,
  parseJournalSearchParams,
  serializeJournalSearchParams,
  splitOpeningLeadIn,
} from './journal';

function makeFixturePosts(count: number): JournalPost[] {
  const categories = ['Tradition', 'Craft', 'Collecting'] as const;
  return Array.from({ length: count }, (_, idx) => {
    const category = categories[idx % categories.length];
    const blocks: JournalBlock[] = [
      {
        type: 'paragraph',
        text: `Fixture essay ${idx + 1} discussing traditional Patachitra cloth preparation and mineral pigments.`,
      },
      {
        type: 'heading',
        level: 2,
        text: 'Overview',
      },
      {
        type: 'heading',
        level: 3,
        text: 'Overview',
      },
      {
        type: 'quote',
        text: 'Prepared cloth holds mineral colour with quiet permanence.',
        attribution: null,
      },
      {
        type: 'markdown',
        content: 'See [the collection](/artworks) for uncropped panels.',
      },
    ];
    return {
      slug: `fixture-post-${idx + 1}`,
      title: `Fixture Story ${idx + 1}`,
      dek: `Editorial dek for fixture story ${idx + 1}.`,
      excerpt: `Editorial dek for fixture story ${idx + 1}.`,
      category,
      publishedAt: idx % 2 === 0 ? '2026-01-15' : null,
      author: null,
      heroImage: {
        src: null,
        alt: `Fixture hero ${idx + 1}`,
        w: 1200,
        h: 800,
      },
      image: {
        src: null,
        alt: `Fixture hero ${idx + 1}`,
        w: 1200,
        h: 800,
      },
      blocks,
      artworkSlugs: ['shri-jagannath-trinity-scroll'],
      body: extractPostText({ blocks, body: '' }),
      sample: true,
    };
  });
}

test('sample posts satisfy extended block schema with null unconfirmed metadata', () => {
  assert.equal(posts.length, 3);
  for (const post of posts) {
    assert.equal(post.sample, true);
    assert.equal(post.publishedAt, null);
    assert.equal(post.author, null);
    assert.ok(post.dek.length > 10);
    assert.ok(post.blocks.length >= 4);
    assert.ok(post.artworkSlugs.length >= 1);
    assert.ok(computePostReadingTime(post) >= 1);
  }
});

test('extractPostHeadings generates unique deduplicated IDs for h2 and h3 blocks', () => {
  const fixture = makeFixturePosts(1)[0];
  const headings = extractPostHeadings(fixture.blocks);
  assert.equal(headings.length, 2);
  assert.deepEqual(headings[0], { id: 'overview', level: 2, text: 'Overview' });
  assert.deepEqual(headings[1], {
    id: 'overview-2',
    level: 3,
    text: 'Overview',
  });
});

test('collectPostLightboxImages indexes hero, single image, and imagePair in order', () => {
  const craftPost = posts.find((p) => p.slug === 'how-a-patachitra-is-made');
  assert.ok(craftPost);
  const images = collectPostLightboxImages(craftPost);
  // 1 hero + 2 images inside imagePair = 3
  assert.equal(images.length, 3);
  assert.equal(images[0].key, 'hero');
  assert.ok(images[1].key.endsWith('-0'));
  assert.ok(images[2].key.endsWith('-1'));
});

test('journal URL params, filtering, search, counts, and adjacency scale across 1, 3, and 30 posts', () => {
  const parsed = parseJournalSearchParams({
    category: 'craft',
    view: 'index',
    q: 'lacquer',
  });
  assert.deepEqual(parsed, { category: 'Craft', view: 'index', q: 'lacquer' });
  assert.equal(
    serializeJournalSearchParams(parsed),
    'category=Craft&view=index&q=lacquer'
  );

  // Invalid values reset cleanly
  const sanitized = parseJournalSearchParams({
    category: 'unknown',
    view: 'carousel',
    q: '   ',
  });
  assert.equal(serializeJournalSearchParams(sanitized), '');

  // 1-post set
  const one = makeFixturePosts(1);
  assert.equal(getJournalCategoryCounts(one).All, 1);
  assert.deepEqual(getAdjacentPosts(one, 'fixture-post-1'), {
    prev: null,
    next: null,
  });

  // 3-post real set
  const lacquerMatches = filterJournalPosts(posts, {
    category: 'All',
    q: 'lacquer',
  });
  assert.equal(lacquerMatches.length, 2);

  // 30-post set
  const thirty = makeFixturePosts(30);
  const counts30 = getJournalCategoryCounts(thirty);
  assert.equal(counts30.All, 30);
  assert.equal(counts30.Tradition, 10);
  assert.equal(counts30.Craft, 10);
  assert.equal(counts30.Collecting, 10);

  const midAdj = getAdjacentPosts(thirty, 'fixture-post-15');
  assert.equal(midAdj.prev?.slug, 'fixture-post-14');
  assert.equal(midAdj.next?.slug, 'fixture-post-16');
});

test('getGalleryArtworksForPost returns 3 unique artworks and formatPublishedDate handles null', () => {
  const related = getGalleryArtworksForPost(posts[0], artworks, 3);
  assert.equal(related.length, 3);
  assert.equal(new Set(related.map((a) => a.slug)).size, 3);

  assert.equal(formatPublishedDate(null), null);
  assert.equal(formatPublishedDate('not-a-date'), null);
  assert.equal(formatPublishedDate('2026-01-15'), '15 January 2026');

  const lead = splitOpeningLeadIn('The word Patachitra joins two terms.');
  assert.equal(lead.leadPhrase, 'The word Patachitra');
  assert.equal(lead.rest, 'joins two terms.');
});
