import test from 'node:test';
import assert from 'node:assert/strict';
import { siteConfig } from '../config/site';
import { artworks } from '../data/artworks';
import { categories } from '../data/categories';
import { posts } from '../data/posts';
import { artists } from '../data/artists';
import { ABOUT_STORY_PARAGRAPHS } from '../data/about';
import {
  buildArtGalleryJsonLd,
  buildArticleJsonLd,
  buildVisualArtworkJsonLd,
  buildWhatsAppUrl,
  computeReadingTimeMinutes,
  countWords,
  filterAndSortArtworks,
  filterPostsByCategory,
  formatDimensionsCm,
  formatPrice,
  getAspectClass,
  getPostBySlug,
  getRelatedArtworks,
  getRelatedPosts,
  getSizeBucket,
  hasAnySocial,
  isSafeHttpsUrl,
  parseArtworkFilters,
  serializeArtworkFilters,
} from './gallery';

test('siteConfig holds Gallery OCI identity and null CLIENT_TO_PROVIDE fields', () => {
  assert.equal(siteConfig.name, 'Gallery OCI');
  assert.equal(siteConfig.odiaScript, 'ପଟ୍ଟଚିତ୍ର');
  assert.equal(siteConfig.city, 'Bhubaneswar, Odisha, India');
  assert.equal(siteConfig.address, null);
  assert.equal(siteConfig.phone, null);
  assert.equal(siteConfig.whatsapp, null);
  assert.equal(siteConfig.email, null);
  assert.equal(siteConfig.hours, null);
  assert.equal(siteConfig.mapsUrl, null);
  assert.equal(siteConfig.mapEmbedUrl, null);
  assert.equal(hasAnySocial(siteConfig.socials), false);
});

test('seeded artworks satisfy anti-hallucination and schema invariants', () => {
  assert.equal(artworks.length, 12);
  const categorySlugs = new Set(categories.map((c) => c.slug));
  assert.equal(categorySlugs.size, 6);

  for (const piece of artworks) {
    assert.equal(piece.sample, true);
    assert.equal(piece.artist, null);
    assert.equal(piece.price, null);
    assert.ok(categorySlugs.has(piece.category));
    assert.ok(
      countWords(piece.story) <= 30,
      `Artwork "${piece.slug}" story exceeds 30 words (${countWords(piece.story)})`
    );
    assert.ok(piece.images.length >= 1);
    for (const img of piece.images) {
      assert.equal(img.src, null);
      assert.ok(img.alt.length > 5);
    }
  }
});

test('seeded journal posts are <= 150 words and flagged sample', () => {
  assert.equal(posts.length, 3);
  for (const post of posts) {
    assert.equal(post.sample, true);
    const words = countWords(post.body);
    assert.ok(
      words <= 150,
      `Post "${post.slug}" body exceeds 150 words (${words})`
    );
    assert.ok(computeReadingTimeMinutes(post.body) >= 1);
  }
});

test('artists array starts empty', () => {
  assert.equal(artists.length, 0);
});

test('pure formatting and helper functions behave accurately', () => {
  assert.equal(formatDimensionsCm({ width: 60, height: 90 }), '60 × 90 cm');
  assert.equal(formatPrice(null), 'Price on request');
  assert.equal(formatPrice(25000), '₹25,000');

  assert.equal(getSizeBucket({ width: 40, height: 55 }), 'small');
  assert.equal(getSizeBucket({ width: 60, height: 90 }), 'medium');
  assert.equal(getSizeBucket({ width: 120, height: 60 }), 'large');

  assert.equal(buildWhatsAppUrl(null, 'Hello'), null);
  assert.equal(
    buildWhatsAppUrl('+91 98765 43210', "Hi, I'm interested"),
    "https://wa.me/919876543210?text=Hi%2C%20I'm%20interested"
  );

  assert.equal(getAspectClass(600, 800), 'aspect-[3/4]');
  assert.equal(getAspectClass(800, 800), 'aspect-square');
  assert.equal(getAspectClass(1200, 800), 'aspect-[3/2]');
  assert.equal(getAspectClass(1200, 600), 'aspect-[2/1]');
});

test('ArtGallery JSON-LD omits null fields and includes provided values', () => {
  const ld = buildArtGalleryJsonLd(siteConfig);
  assert.equal(ld['@type'], 'ArtGallery');
  assert.equal(ld.name, 'Gallery OCI');
  assert.equal('telephone' in ld, false);
  assert.equal('email' in ld, false);
  assert.equal('openingHours' in ld, false);
  assert.equal('hasMap' in ld, false);
  assert.equal('sameAs' in ld, false);
});

test('artwork URL filters parse, serialize, and filter deterministically', () => {
  const parsed = parseArtworkFilters({
    category: 'jagannath-trinity',
    status: 'available',
    size: 'medium',
    sort: 'newest',
  });
  assert.deepEqual(parsed, {
    category: 'jagannath-trinity',
    status: 'available',
    size: 'medium',
    sort: 'newest',
  });

  const qs = serializeArtworkFilters(parsed);
  assert.equal(
    qs,
    'category=jagannath-trinity&status=available&size=medium&sort=newest'
  );

  // Invalid values safely fall back to defaults
  const sanitized = parseArtworkFilters({
    category: 'not-real',
    status: 'unknown',
    size: 'giant',
    sort: 'random',
  });
  assert.equal(serializeArtworkFilters(sanitized), '');

  const jagannathOnly = filterAndSortArtworks(artworks, {
    category: 'jagannath-trinity',
    status: 'all',
    size: 'all',
    sort: 'featured',
  });
  assert.equal(jagannathOnly.length, 2);
  assert.equal(jagannathOnly[0].featured, true);

  const emptyCombo = filterAndSortArtworks(artworks, {
    category: 'jagannath-trinity',
    status: 'sold',
    size: 'all',
    sort: 'featured',
  });
  assert.equal(emptyCombo.length, 0);
});

test('getRelatedArtworks returns only same-category siblings excluding self', () => {
  const lead = artworks[0];
  const related = getRelatedArtworks(artworks, lead);
  assert.equal(related.length, 1);
  assert.equal(related[0].category, lead.category);
  assert.notEqual(related[0].slug, lead.slug);
});

test('VisualArtwork JSON-LD omits offers when price is null and includes offers when set', () => {
  const unpriced = buildVisualArtworkJsonLd(artworks[0], siteConfig);
  assert.equal(unpriced['@type'], 'VisualArtwork');
  assert.equal(unpriced.name, artworks[0].title);
  assert.equal('offers' in unpriced, false);
  assert.equal('creator' in unpriced, false);

  const priced = buildVisualArtworkJsonLd(
    { ...artworks[0], price: 48000, artist: 'Sample Artist' },
    siteConfig,
    'https://galleryoci.example/artworks/shri-jagannath-trinity-scroll'
  );
  assert.equal('offers' in priced, true);
  assert.equal('creator' in priced, true);
});

test('About gallery story is <= 120 words and contains no founding year', () => {
  const fullStory = ABOUT_STORY_PARAGRAPHS.join(' ');
  const words = countWords(fullStory);
  assert.ok(words > 40 && words <= 120, `About story word count is ${words}`);
  assert.equal(/\b(1[0-9]{3}|20[0-9]{2})\b/.test(fullStory), false);
});

test('journal helpers filter, resolve slugs, pick related posts, and build Article JSON-LD', () => {
  const first = getPostBySlug(posts, 'what-is-patachitra');
  assert.ok(first);
  assert.equal(getPostBySlug(posts, 'missing-slug'), undefined);

  assert.equal(filterPostsByCategory(posts, 'All').length, 3);
  assert.equal(filterPostsByCategory(posts, 'Craft').length, 1);

  const related = getRelatedPosts(posts, first);
  assert.equal(related.length, 2);
  assert.ok(related.every((p) => p.slug !== first.slug));

  const ld = buildArticleJsonLd(first, siteConfig, null);
  assert.equal(ld['@type'], 'Article');
  assert.equal(ld.headline, first.title);
  assert.equal('image' in ld, false);
  assert.equal('mainEntityOfPage' in ld, false);

  const ldWithUrl = buildArticleJsonLd(
    { ...first, image: { ...first.image, src: 'https://example.com/pata.jpg' } },
    siteConfig,
    'https://galleryoci.example/journal/what-is-patachitra'
  );
  assert.equal(ldWithUrl.image, 'https://example.com/pata.jpg');
  assert.ok(ldWithUrl.mainEntityOfPage);
});

test('isSafeHttpsUrl accepts only valid https URLs', () => {
  assert.equal(isSafeHttpsUrl(null), false);
  assert.equal(isSafeHttpsUrl(''), false);
  assert.equal(isSafeHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpsUrl('http://maps.google.com/embed'), false);
  assert.equal(isSafeHttpsUrl('https://www.google.com/maps/embed?pb=123'), true);
});

