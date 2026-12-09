import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { siteConfig } from '@/src/config/site';
import { routeSeo } from '@/src/config/seo';
import { artists } from '@/src/data/artists';
import { ABOUT_SERVICES, ABOUT_STORY_PARAGRAPHS } from '@/src/data/about';
import { ArtImage } from '@/src/components/art/ArtImage';
import { PataBorder } from '@/src/components/art/PataBorder';
import { VisitSection } from '@/src/components/sections/VisitSection';
import { GalleryLinkButton } from '@/src/components/ui/GalleryButton';

export const metadata: Metadata = {
  title: routeSeo.about.title,
  description: routeSeo.about.description,
  alternates: {
    canonical: routeSeo.about.canonical,
  },
  openGraph: {
    title: `${routeSeo.about.title} | ${siteConfig.name}`,
    description: routeSeo.about.description,
    type: 'website',
    url: routeSeo.about.canonical,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${routeSeo.about.title} | ${siteConfig.name}`,
    description: routeSeo.about.description,
  },
};

export default function AboutPage() {
  return (
    <>
      {/* Editorial Hero */}
      <section className="pt-28 sm:pt-36 pb-16 sm:pb-24 bg-paper">
        <div className="gallery-container">
          <div className="max-w-[56ch]">
            <p className="gallery-label text-ink-soft">
              About · {siteConfig.city}
            </p>
            <h1 className="gallery-h1 mt-4 text-ink">
              A quiet room for Odisha’s cloth paintings
            </h1>
          </div>

          <PataBorder variant="divider" className="my-12 lg:my-16" />

          {/* Gallery Story (<= 120 words, no founding year, no named people) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-6 space-y-6 max-w-[60ch]">
              <p className="gallery-label text-ink-soft">The gallery</p>
              {ABOUT_STORY_PARAGRAPHS.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? 'font-serif text-xl sm:text-2xl font-light leading-[1.45] text-ink'
                      : 'text-ink-soft leading-[1.7]'
                  }
                >
                  {paragraph}
                </p>
              ))}

              <div className="pt-4 flex flex-wrap items-center gap-5">
                <GalleryLinkButton href="/artworks" variant="primary">
                  Explore artworks
                </GalleryLinkButton>
                <GalleryLinkButton href="/patachitra" variant="ghost">
                  The art of Patachitra
                </GalleryLinkButton>
              </div>
            </div>

            <div className="lg:col-span-6">
              <PataBorder variant="frame">
                <ArtImage
                  src={null}
                  alt={`${siteConfig.name} viewing room in Bhubaneswar showing Patachitra cloth paintings`}
                  w={1200}
                  h={900}
                  seed="gallery-oci-bhubaneswar-room"
                  dimensionsLabel={`${siteConfig.name} · Bhubaneswar`}
                />
              </PataBorder>
            </div>
          </div>
        </div>
      </section>

      {/* How we work */}
      <section
        aria-labelledby="about-services-heading"
        className="gallery-section bg-paper-deep border-y border-hairline"
      >
        <div className="gallery-container">
          <div className="mb-12 lg:mb-16">
            <p className="gallery-label text-ink-soft">How we work</p>
            <h2 id="about-services-heading" className="gallery-h2 mt-3 text-ink">
              Curated guidance from first look to final wall
            </h2>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-x-10 gap-y-10">
            {ABOUT_SERVICES.map((service) => (
              <li
                key={service.index}
                className="border-t border-hairline pt-6 flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-medium tracking-[0.14em] text-ink-soft tabular-nums">
                    {service.index}
                  </span>
                  <h3 className="mt-4 font-serif text-2xl font-normal text-ink">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">
                    {service.detail}
                  </p>
                </div>

                <Link
                  href={service.href}
                  className="mt-6 inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-ink border-b border-hairline hover:border-vermilion hover:text-vermilion transition-colors self-start whitespace-nowrap"
                >
                  {service.cta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Artists Section — auto-hides completely while src/data/artists.ts is empty */}
      {artists.length > 0 && (
        <section
          aria-labelledby="artists-heading"
          className="gallery-section bg-paper"
        >
          <div className="gallery-container">
            <div className="mb-12 lg:mb-16">
              <p className="gallery-label text-ink-soft">The artists</p>
              <h2 id="artists-heading" className="gallery-h2 mt-3 text-ink">
                Hands behind the brush
              </h2>
            </div>

            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {artists.map((artist) => (
                <li
                  key={artist.slug}
                  className="border-t border-hairline pt-6 space-y-4"
                >
                  {artist.portrait && (
                    <ArtImage
                      src={artist.portrait.src}
                      alt={artist.portrait.alt}
                      w={artist.portrait.w}
                      h={artist.portrait.h}
                      seed={artist.slug}
                      ambient
                    />
                  )}
                  <div>
                    <h3 className="font-serif text-2xl font-normal text-ink">
                      {artist.name}
                    </h3>
                    {artist.village && (
                      <p className="mt-1 gallery-label text-ink-soft">
                        {artist.village}
                      </p>
                    )}
                    {artist.bio && (
                      <p className="mt-3 text-sm text-ink-soft leading-relaxed">
                        {artist.bio}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <VisitSection />
    </>
  );
}
