import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { siteConfig } from '@/src/config/site';
import { categories } from '@/src/data/categories';
import { PataBorder } from '@/src/components/art/PataBorder';
import { VisitSection } from '@/src/components/sections/VisitSection';
import { GalleryLinkButton } from '@/src/components/ui/GalleryButton';

const PatachitraScrollUnroll = dynamic(
  () =>
    import('@/src/components/sections/PatachitraScrollUnroll').then(
      (mod) => mod.PatachitraScrollUnroll
    ),
  {
    loading: () => (
      <section
        aria-label="How a Patachitra is made"
        className="gallery-section bg-paper-deep border-y border-hairline"
      >
        <div className="gallery-container">
          <p className="gallery-label text-ink-soft">Unrolling the process</p>
          <h2 className="gallery-h2 mt-3 text-ink">How a pata is made</h2>
        </div>
      </section>
    ),
  }
);

const PATACHITRA_DESC =
  'Discover Odisha’s cloth-based scroll painting tradition — how the cloth is prepared, natural pigments are made, and sacred themes are painted.';

export const metadata: Metadata = {
  title: 'The Art of Patachitra',
  description: PATACHITRA_DESC,
  alternates: {
    canonical: '/patachitra',
  },
  openGraph: {
    title: `The Art of Patachitra | ${siteConfig.name}`,
    description: PATACHITRA_DESC,
    type: 'website',
    url: '/patachitra',
  },
  twitter: {
    card: 'summary_large_image',
    title: `The Art of Patachitra | ${siteConfig.name}`,
    description: PATACHITRA_DESC,
  },
};

const HERITAGE_PIGMENTS = [
  {
    name: 'Conch-shell white',
    source: 'Natural shell & chalk',
    role: 'Highlights, fine ornaments and prepared cloth ground.',
    swatchClass: 'bg-paper border border-hairline',
  },
  {
    name: 'Hingula red',
    source: 'Mineral pigment',
    role: 'Sacred robes, framing registers and rich warm grounds.',
    swatchClass: 'bg-vermilion',
  },
  {
    name: 'Harital yellow',
    source: 'Mineral pigment',
    role: 'Garlands, ornaments and decorative border detail.',
    swatchClass: 'bg-ochre',
  },
  {
    name: 'Lamp-soot black',
    source: 'Natural lamp soot',
    role: 'Bold outlines, expressive eyes and crisp rhythmic linework.',
    swatchClass: 'bg-ink',
  },
  {
    name: 'Plant greens',
    source: 'Botanical extracts',
    role: 'Foliage, groves, canopies and natural landscapes.',
    swatchClass: 'bg-forest',
  },
  {
    name: 'Indigo',
    source: 'Natural indigo',
    role: 'Deep skies, rivers and sacred iconography.',
    swatchClass: 'bg-indigo',
  },
] as const;

export default function PatachitraPage() {
  return (
    <>
      {/* Editorial Hero */}
      <section className="pt-28 sm:pt-36 pb-16 sm:pb-24 bg-paper">
        <div className="gallery-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-end">
            <div className="lg:col-span-8">
              <p className="gallery-label text-ink-soft">
                Odisha · Puri &amp; Raghurajpur
              </p>
              <h1 className="gallery-h1 mt-4 text-ink">
                Pata means cloth. Chitra means picture.
              </h1>
            </div>

            <div className="lg:col-span-4 lg:pb-2 lg:text-right">
              <p
                lang="or"
                className="font-odia text-3xl sm:text-4xl text-ink-soft/85 leading-snug"
              >
                {siteConfig.odiaScript}
              </p>
              <p className="mt-2 gallery-label text-ink-soft">
                Cloth-based scroll painting
              </p>
            </div>
          </div>

          <PataBorder variant="divider" className="my-12 lg:my-16" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
            <div className="lg:col-span-4">
              <p className="gallery-label text-ink-soft">The tradition</p>
            </div>
            <div className="lg:col-span-8 space-y-5 max-w-[62ch]">
              <p className="font-serif text-2xl sm:text-[1.75rem] font-light leading-[1.35] text-ink">
                Patachitra is a traditional cloth-based scroll painting form of
                Odisha, associated especially with Puri and the craft village of
                Raghurajpur.
              </p>
              <p className="text-ink-soft leading-[1.7]">
                Each work brings together a hand-prepared cloth surface,
                natural and mineral colours bound with natural gum, steady
                brushwork and the intricate decorative borders that frame every
                story.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pinned horizontal scroll unroll (desktop >= 1024px) / vertical stack (mobile & reduced motion) */}
      <PatachitraScrollUnroll />

      {/* Heritage Pigment Palette Strip */}
      <section
        aria-labelledby="pigments-heading"
        className="gallery-section bg-paper"
      >
        <div className="gallery-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 mb-12 lg:mb-16">
            <div className="lg:col-span-5">
              <p className="gallery-label text-ink-soft">Heritage palette</p>
              <h2 id="pigments-heading" className="gallery-h2 mt-3 text-ink">
                Colours from shell, mineral, soot and leaf
              </h2>
            </div>
            <div className="lg:col-span-7 lg:pt-6">
              <p className="max-w-[56ch] text-ink-soft leading-[1.7]">
                Traditional Patachitra colours are prepared from natural and
                mineral sources and bound with natural gum. Together they form
                a restrained, earth-born palette that gives every painting its
                depth and quiet permanence.
              </p>
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {HERITAGE_PIGMENTS.map((pigment) => (
              <li
                key={pigment.name}
                className="border-t border-hairline pt-6 flex flex-col"
              >
                <div
                  aria-hidden="true"
                  className={`h-14 w-full rounded-[2px] ${pigment.swatchClass}`}
                />
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-xl font-normal text-ink">
                    {pigment.name}
                  </h3>
                  <span className="gallery-label text-ink-soft shrink-0">
                    {pigment.source}
                  </span>
                </div>
                <p className="mt-2 text-sm text-ink-soft leading-relaxed">
                  {pigment.role}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Sacred & Epic Themes */}
      <section
        aria-labelledby="themes-heading"
        className="gallery-section bg-forest text-paper"
      >
        <div className="gallery-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 mb-12 lg:mb-16">
            <div className="lg:col-span-5">
              <p className="gallery-label text-paper/75">Iconography</p>
              <h2 id="themes-heading" className="gallery-h2 mt-3 text-paper">
                Stories carried on cloth
              </h2>
            </div>
            <div className="lg:col-span-7 lg:pt-6">
              <p className="max-w-[56ch] text-paper/85 leading-[1.7]">
                From Lord Jagannath and the Trinity (Jagannath, Balabhadra and
                Subhadra) to Krishna Leela, episodes from the Ramayana and
                Mahabharata, Dashavatara and the Tree of Life, Patachitra gives
                visual form to enduring narratives.
              </p>
            </div>
          </div>

          <ul className="divide-y divide-paper/20 border-y border-paper/20">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/artworks?category=${category.slug}`}
                  className="group py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-baseline hover:bg-paper/5 transition-colors -mx-3 px-3 rounded-[2px]"
                >
                  <span className="md:col-span-1 text-xs tracking-[0.14em] text-paper/70 tabular-nums">
                    {category.index}
                  </span>
                  <h3 className="md:col-span-4 font-serif text-2xl font-light text-paper group-hover:text-paper transition-colors">
                    {category.name}
                  </h3>
                  <p className="md:col-span-6 text-sm text-paper/80 leading-relaxed">
                    {category.summary}
                  </p>
                  <span className="md:col-span-1 md:justify-self-end inline-flex items-center text-paper/80 group-hover:text-paper group-hover:translate-x-1 transition-transform">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">Explore {category.name}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-12 flex flex-wrap items-center gap-5">
            <GalleryLinkButton href="/artworks" variant="paper">
              Explore the collection
            </GalleryLinkButton>
            <GalleryLinkButton
              href="/contact?type=commission"
              variant="outline"
              className="border-paper/40 text-paper hover:border-paper hover:bg-paper/10 hover:text-paper"
            >
              Commission a piece
            </GalleryLinkButton>
          </div>
        </div>
      </section>

      <VisitSection />
    </>
  );
}
