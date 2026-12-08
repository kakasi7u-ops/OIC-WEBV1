import { siteConfig } from '@/src/config/site';

export interface JournalPost {
  slug: string;
  title: string;
  category: 'Tradition' | 'Craft' | 'Collecting';
  excerpt: string;
  body: string;
  image: {
    src: string | null;
    alt: string;
    w: number;
    h: number;
  };
  sample: true;
}

export const posts: JournalPost[] = [
  {
    slug: 'what-is-patachitra',
    title: 'What is Patachitra?',
    category: 'Tradition',
    excerpt:
      'From the words pata (cloth) and chitra (picture), Odisha’s scroll painting tradition brings sacred narratives and bold linework together.',
    body: `The word Patachitra joins two terms: "pata", meaning cloth, and "chitra", meaning picture. It is a traditional cloth-based scroll painting form of Odisha, associated especially with Puri and the craft village of Raghurajpur.

Rather than working on paper or stretched canvas, the painter prepares a cloth surface with a paste of tamarind-seed gum and chalk, then dries and polishes it until it feels firm and smooth. Every composition is anchored by strong outlines, natural mineral colours, and decorative borders that frame the story.

Common subjects include Lord Jagannath and the Trinity (Jagannath, Balabhadra and Subhadra), Krishna Leela, episodes from the Ramayana and the Mahabharata, Dashavatara, and the Tree of Life.`,
    image: {
      src: null,
      alt: 'Prepared Patachitra cloth scroll with traditional decorative borders',
      w: 1200,
      h: 800,
    },
    sample: true,
  },
  {
    slug: 'how-a-patachitra-is-made',
    title: 'How a Patachitra is made',
    category: 'Craft',
    excerpt:
      'Four patient stages turn plain cloth, chalk, tamarind-seed gum and mineral pigments into a finished Patachitra scroll.',
    body: `Every Patachitra begins with the cloth itself. Layers of cloth are bonded with a paste made from tamarind-seed gum and chalk, then dried and polished until the ground is ready to receive fine brushwork.

Colours are prepared from natural and mineral sources and bound with natural gum: conch-shell white, hingula red, harital yellow, lamp-soot black, plant greens and indigo.

Working with fine brushes, the painter builds the composition with steady outlines, flat fields of rich colour, and the intricate decorative borders that are a defining feature of the tradition. Selected paintings are then finished with a thin coat of lacquer to protect the surface and lend a quiet sheen.`,
    image: {
      src: null,
      alt: 'Natural mineral pigments and fine brushes used in Patachitra painting',
      w: 1200,
      h: 800,
    },
    sample: true,
  },
  {
    slug: 'choosing-a-patachitra-for-your-home',
    title: 'Choosing a Patachitra for your home',
    category: 'Collecting',
    excerpt:
      'Begin with the story you wish to live with, the proportion of your wall, and the natural colour mood of the painting.',
    body: `Choosing a Patachitra starts with the story at its centre. Some collectors are drawn to Lord Jagannath and the Trinity or Dashavatara for a quiet sanctum or entrance wall; others prefer the lyrical movement of Krishna Leela, epic episodes from the Ramayana and Mahabharata, or the calm symmetry of a Tree of Life.

Look closely at proportion and finish. Horizontal scrolls suit long dining or study walls, while vertical panels sit naturally between architectural openings. Notice the fine brushwork along the decorative borders and whether the surface carries a soft matte chalkiness or a gentle lacquer sheen.

At ${siteConfig.name} in Bhubaneswar, we share the medium, exact dimensions and story behind every painting so you can choose with clarity.`,
    image: {
      src: null,
      alt: 'Framed Patachitra scroll displayed on a warm neutral gallery wall',
      w: 1200,
      h: 800,
    },
    sample: true,
  },
];
