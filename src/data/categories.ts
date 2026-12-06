export type CategorySlug =
  | 'jagannath-trinity'
  | 'krishna-leela'
  | 'ramayana-epics'
  | 'dashavatara'
  | 'tree-of-life'
  | 'folk-village-life';

export interface Category {
  slug: CategorySlug;
  index: string;
  name: string;
  summary: string;
  sample: true;
}

export const categories: Category[] = [
  {
    slug: 'jagannath-trinity',
    index: '01',
    name: 'Jagannath & Trinity',
    summary:
      'Lord Jagannath, Balabhadra and Subhadra painted in the bold iconographic language of Puri and Raghurajpur.',
    sample: true,
  },
  {
    slug: 'krishna-leela',
    index: '02',
    name: 'Krishna Leela',
    summary:
      'Episodes from the life of Krishna set within rhythmic floral borders and natural mineral colour.',
    sample: true,
  },
  {
    slug: 'ramayana-epics',
    index: '03',
    name: 'Ramayana & Epics',
    summary:
      'Narrative cloth scrolls depicting scenes from the Ramayana and the Mahabharata in fine brushwork.',
    sample: true,
  },
  {
    slug: 'dashavatara',
    index: '04',
    name: 'Dashavatara',
    summary:
      'The ten incarnations of Vishnu arranged in structured registers framed by traditional decorative borders.',
    sample: true,
  },
  {
    slug: 'tree-of-life',
    index: '05',
    name: 'Tree of Life',
    summary:
      'Branching botanical forms filled with foliage, birds and fine detail painted on prepared cloth.',
    sample: true,
  },
  {
    slug: 'folk-village-life',
    index: '06',
    name: 'Folk & Village Life',
    summary:
      'Everyday scenes, processions and motifs rooted in the visual vocabulary of Odisha’s scroll painters.',
    sample: true,
  },
];

export function getCategoryBySlug(slug: CategorySlug): Category {
  const found = categories.find((c) => c.slug === slug);
  if (!found) {
    throw new Error(`Unknown category slug: ${slug}`);
  }
  return found;
}
