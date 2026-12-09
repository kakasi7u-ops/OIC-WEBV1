import { siteConfig } from '@/src/config/site';

export type JournalCategory = 'Tradition' | 'Craft' | 'Collecting';

export interface JournalImageAsset {
  src: string | null;
  alt: string;
  w: number;
  h: number;
  caption?: string;
}

export type JournalBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; level: 2 | 3; text: string; id?: string }
  | { type: 'quote'; text: string; attribution: string | null }
  | {
      type: 'image';
      src: string | null;
      alt: string;
      w: number;
      h: number;
      caption?: string;
    }
  | {
      type: 'imagePair';
      images: [JournalImageAsset, JournalImageAsset];
      caption?: string;
    }
  | { type: 'artwork'; slug: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'divider' }
  | { type: 'markdown'; content: string };

export interface JournalPost {
  slug: string;
  title: string;
  dek: string;
  /** Alias preserved for existing SEO & card consumers */
  excerpt: string;
  category: JournalCategory;
  publishedAt: string | null;
  author: string | null;
  heroImage: JournalImageAsset | null;
  /** Alias preserved for existing consumers */
  image: JournalImageAsset;
  blocks: JournalBlock[];
  artworkSlugs: string[];
  /** Plain-text body derived from text blocks for JSON-LD & existing consumers */
  body: string;
  sample: true;
}

function derivePlainBody(blocks: JournalBlock[]): string {
  return blocks
    .map((block) => {
      switch (block.type) {
        case 'paragraph':
          return block.text;
        case 'heading':
          return block.text;
        case 'quote':
          return block.attribution
            ? `${block.text} — ${block.attribution}`
            : block.text;
        case 'list':
          return block.items.join(' ');
        case 'markdown':
          return block.content;
        case 'image':
        case 'imagePair':
        case 'artwork':
        case 'divider':
          return '';
      }
    })
    .filter(Boolean)
    .join('\n\n');
}

function createSamplePost(input: {
  slug: string;
  title: string;
  dek: string;
  category: JournalCategory;
  publishedAt: string | null;
  author: string | null;
  heroImage: JournalImageAsset;
  blocks: JournalBlock[];
  artworkSlugs: string[];
}): JournalPost {
  return {
    slug: input.slug,
    title: input.title,
    dek: input.dek,
    excerpt: input.dek,
    category: input.category,
    publishedAt: input.publishedAt,
    author: input.author,
    heroImage: input.heroImage,
    image: input.heroImage,
    blocks: input.blocks,
    artworkSlugs: input.artworkSlugs,
    body: derivePlainBody(input.blocks),
    sample: true,
  };
}

export const posts: JournalPost[] = [
  createSamplePost({
    slug: 'what-is-patachitra',
    title: 'What is Patachitra?',
    dek: 'From the words pata (cloth) and chitra (picture), Odisha’s scroll painting tradition brings sacred narratives and bold linework together.',
    category: 'Tradition',
    publishedAt: null,
    author: null,
    heroImage: {
      src: null,
      alt: 'Prepared Patachitra cloth scroll with traditional decorative borders',
      w: 1200,
      h: 800,
      caption:
        'A traditional Patachitra composition painted on prepared cloth with ornamental borders.',
    },
    artworkSlugs: [
      'shri-jagannath-trinity-scroll',
      'ramayana-narrative-scroll',
      'krishna-raas-leela-frieze',
    ],
    blocks: [
      {
        type: 'paragraph',
        text: 'The word Patachitra joins two terms: “pata”, meaning cloth, and “chitra”, meaning picture. It is a traditional cloth-based scroll painting form of Odisha, associated especially with Puri and the craft village of Raghurajpur.',
      },
      {
        type: 'heading',
        level: 2,
        text: 'Prepared cloth and steady outlines',
      },
      {
        type: 'paragraph',
        text: 'Rather than working on paper or stretched canvas, the painter prepares a cloth surface with a paste of tamarind-seed gum and chalk, then dries and polishes it until it feels firm and smooth. Every composition is anchored by strong outlines, natural mineral colours, and decorative borders that frame the story.',
      },
      {
        type: 'artwork',
        slug: 'shri-jagannath-trinity-scroll',
      },
      {
        type: 'divider',
      },
      {
        type: 'heading',
        level: 2,
        text: 'Sacred narratives and recurring themes',
      },
      {
        type: 'paragraph',
        text: 'Traditional scrolls return to stories shared across Odisha’s temples and households:',
      },
      {
        type: 'list',
        items: [
          'Lord Jagannath and the Trinity — Jagannath, Balabhadra and Subhadra',
          'Krishna Leela and episodes from the Ramayana and the Mahabharata',
          'Dashavatara and the branching Tree of Life',
        ],
      },
      {
        type: 'image',
        src: null,
        alt: 'Close study of Patachitra decorative border linework on prepared cloth',
        w: 1200,
        h: 750,
        caption:
          'Fine ornamental borders enclose each narrative band and hold the composition together.',
      },
    ],
  }),

  createSamplePost({
    slug: 'how-a-patachitra-is-made',
    title: 'How a Patachitra is made',
    dek: 'Four patient stages turn plain cloth, chalk, tamarind-seed gum and mineral pigments into a finished Patachitra scroll.',
    category: 'Craft',
    publishedAt: null,
    author: null,
    heroImage: {
      src: null,
      alt: 'Natural mineral pigments and fine brushes used in Patachitra painting',
      w: 1200,
      h: 800,
      caption:
        'Natural mineral pigments, fine brushes, and prepared cloth at the painter’s worktable.',
    },
    artworkSlugs: [
      'dashavatara-ten-forms',
      'jagannath-temple-sanctum',
      'village-procession-scroll',
    ],
    blocks: [
      {
        type: 'paragraph',
        text: 'Every Patachitra begins with the cloth itself. Layers of cloth are bonded with a paste made from tamarind-seed gum and chalk, then dried and polished until the ground is ready to receive fine brushwork.',
      },
      {
        type: 'heading',
        level: 2,
        text: 'Natural and mineral pigments',
      },
      {
        type: 'paragraph',
        text: 'Colours are prepared from natural and mineral sources and bound with natural gum: conch-shell white, hingula red, harital yellow, lamp-soot black, plant greens and indigo.',
      },
      {
        type: 'imagePair',
        images: [
          {
            src: null,
            alt: 'Polished tamarind-seed gum and chalk cloth ground prepared for painting',
            w: 800,
            h: 600,
          },
          {
            src: null,
            alt: 'Bowls of conch-shell white, hingula red, harital yellow and lamp-soot black pigments',
            w: 800,
            h: 600,
          },
        ],
        caption:
          'Left: chalk and tamarind-gum prepared cloth. Right: natural mineral pigments bound with gum.',
      },
      {
        type: 'divider',
      },
      {
        type: 'heading',
        level: 2,
        text: 'Brushwork and lacquer finish',
      },
      {
        type: 'paragraph',
        text: 'Working with fine brushes, the painter builds the composition with steady outlines, flat fields of rich colour, and the intricate decorative borders that define the tradition. Selected paintings are finished with a thin coat of lacquer to protect the surface and lend a quiet sheen.',
      },
      {
        type: 'artwork',
        slug: 'dashavatara-ten-forms',
      },
    ],
  }),

  createSamplePost({
    slug: 'choosing-a-patachitra-for-your-home',
    title: 'Choosing a Patachitra for your home',
    dek: 'Begin with the story you wish to live with, the proportion of your wall, and the natural colour mood of the painting.',
    category: 'Collecting',
    publishedAt: null,
    author: null,
    heroImage: {
      src: null,
      alt: 'Framed Patachitra scroll displayed on a warm neutral gallery wall',
      w: 1200,
      h: 800,
      caption:
        'A Patachitra scroll hung on a calm neutral wall where its mineral pigments can breathe.',
    },
    artworkSlugs: [
      'kalpavriksha-tree-of-life',
      'krishna-raas-leela-frieze',
      'ramayana-narrative-scroll',
    ],
    blocks: [
      {
        type: 'paragraph',
        text: 'Choosing a Patachitra starts with the story at its centre. Some collectors are drawn to Lord Jagannath and the Trinity or Dashavatara for a quiet sanctum or entrance wall; others prefer Krishna Leela, epic episodes from the Ramayana and Mahabharata, or the calm symmetry of a Tree of Life.',
      },
      {
        type: 'heading',
        level: 2,
        text: 'Reading proportion and surface',
      },
      {
        type: 'paragraph',
        text: 'Horizontal scrolls suit long dining or study walls, while vertical panels sit naturally between architectural openings. Look closely at the fine brushwork along the decorative borders and whether the surface carries a soft matte chalkiness or a gentle lacquer sheen.',
      },
      {
        type: 'artwork',
        slug: 'kalpavriksha-tree-of-life',
      },
      {
        type: 'divider',
      },
      {
        type: 'heading',
        level: 2,
        text: 'Choosing with clarity in Bhubaneswar',
      },
      {
        type: 'paragraph',
        text: `At ${siteConfig.name} in Bhubaneswar, we share the medium, exact dimensions and story behind every painting so you can choose with clarity.`,
      },
    ],
  }),
];
