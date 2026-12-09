import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '@/src/config/site';
import { routeSeo } from '@/src/config/seo';
import {
  buildWhatsAppUrl,
  hasAnySocial,
  isSafeHttpsUrl,
} from '@/src/lib/gallery';
import { PataBorder } from '@/src/components/art/PataBorder';
import { ContactFormSection } from '@/src/components/sections/ContactFormSection';
import { GalleryLinkButton } from '@/src/components/ui/GalleryButton';
import { FormLoadingSkeleton } from '@/src/components/ui/PaperSkeleton';

export const metadata: Metadata = {
  title: routeSeo.contact.title,
  description: routeSeo.contact.description,
  alternates: {
    canonical: routeSeo.contact.canonical,
  },
  openGraph: {
    title: `${routeSeo.contact.title} | ${siteConfig.name}`,
    description: routeSeo.contact.description,
    type: 'website',
    url: routeSeo.contact.canonical,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${routeSeo.contact.title} | ${siteConfig.name}`,
    description: routeSeo.contact.description,
  },
};

const ENQUIRY_GUIDE_STEPS = [
  {
    index: '01',
    title: 'Selecting from the collection',
    body: 'Share the title or accession number of any painting that speaks to you. We respond with current availability, detailed close-up photographs on request, and framing guidance.',
  },
  {
    index: '02',
    title: 'Commissioning on prepared cloth',
    body: 'Every Patachitra begins with hand-prepared cloth and natural mineral pigments. Share your wall proportions and chosen narrative theme, and we will guide the composition from the outset.',
  },
  {
    index: '03',
    title: 'Visiting in Bhubaneswar',
    body: 'Seeing traditional cloth paintings in person reveals the fineness of the linework and lacquer sheen. Write to us with preferred dates to arrange a quiet viewing in Bhubaneswar.',
  },
];

export default function ContactPage() {
  const whatsappUrl = buildWhatsAppUrl(
    siteConfig.whatsapp,
    `Hi ${siteConfig.name}, I would like to enquire about a Patachitra painting.`
  );
  const hasDirectDetails = Boolean(
    siteConfig.address ||
      siteConfig.hours ||
      siteConfig.phone ||
      siteConfig.email ||
      whatsappUrl
  );
  const showSocials = hasAnySocial(siteConfig.socials);
  const safeMapEmbedUrl = isSafeHttpsUrl(siteConfig.mapEmbedUrl)
    ? siteConfig.mapEmbedUrl
    : null;

  const galleryDetailsPlate = (
    <div className="rounded-[2px] border border-hairline bg-paper-deep/45 p-6 sm:p-7 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="gallery-label text-ink-soft">The gallery</p>
          <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-light text-ink">
            {siteConfig.name}
          </h2>
          <p className="mt-1 text-sm text-ink-soft">{siteConfig.city}</p>
        </div>
        <span
          lang="or"
          className="font-odia text-lg text-ink-soft/75 shrink-0 pt-1"
        >
          {siteConfig.odiaScript}
        </span>
      </div>

      {hasDirectDetails ? (
        <dl className="divide-y divide-hairline border-y border-hairline">
          {siteConfig.address && (
            <div className="py-3.5 space-y-1">
              <dt className="gallery-label text-ink-soft">Address</dt>
              <dd className="text-sm text-ink leading-relaxed">
                {siteConfig.address}
              </dd>
            </div>
          )}

          {siteConfig.hours && (
            <div className="py-3.5 space-y-1">
              <dt className="gallery-label text-ink-soft">Hours</dt>
              <dd className="text-sm text-ink">{siteConfig.hours}</dd>
            </div>
          )}

          {siteConfig.phone && (
            <div className="py-3.5 space-y-1">
              <dt className="gallery-label text-ink-soft">Phone</dt>
              <dd>
                <a
                  href={`tel:${siteConfig.phone}`}
                  className="text-sm text-ink hover:text-vermilion transition-colors tabular-nums"
                >
                  {siteConfig.phone}
                </a>
              </dd>
            </div>
          )}

          {siteConfig.email && (
            <div className="py-3.5 space-y-1">
              <dt className="gallery-label text-ink-soft">Email</dt>
              <dd>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="text-sm text-ink hover:text-vermilion transition-colors break-all"
                >
                  {siteConfig.email}
                </a>
              </dd>
            </div>
          )}
        </dl>
      ) : (
        <div className="border-y border-hairline py-5 space-y-2">
          <p className="text-sm text-ink leading-relaxed">
            Private viewings and consultations in {siteConfig.city}.
          </p>
          <p className="text-xs text-ink-soft leading-relaxed">
            Full street address, visiting hours and direct phone and WhatsApp
            contacts for {siteConfig.name} will be published here shortly. Use
            the correspondence sheet opposite to reach the gallery directly.
          </p>
        </div>
      )}

      {(whatsappUrl || siteConfig.mapsUrl) && (
        <div className="flex flex-wrap items-center gap-3">
          {whatsappUrl && (
            <GalleryLinkButton href={whatsappUrl} variant="primary" external>
              Message on WhatsApp
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </GalleryLinkButton>
          )}

          {siteConfig.mapsUrl && (
            <GalleryLinkButton
              href={siteConfig.mapsUrl}
              variant="outline"
              external
            >
              Get directions
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </GalleryLinkButton>
          )}
        </div>
      )}

      {showSocials && (
        <div className="space-y-2.5 pt-1">
          <p className="gallery-label text-ink-soft">Follow</p>
          <div className="flex flex-wrap items-center gap-5 text-sm">
            {siteConfig.socials.instagram && (
              <a
                href={siteConfig.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink hover:text-vermilion transition-colors underline underline-offset-4"
              >
                Instagram
              </a>
            )}
            {siteConfig.socials.facebook && (
              <a
                href={siteConfig.socials.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink hover:text-vermilion transition-colors underline underline-offset-4"
              >
                Facebook
              </a>
            )}
            {siteConfig.socials.youtube && (
              <a
                href={siteConfig.socials.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink hover:text-vermilion transition-colors underline underline-offset-4"
              >
                YouTube
              </a>
            )}
          </div>
        </div>
      )}

      {/* Map iframe rendered ONLY when siteConfig.mapEmbedUrl is configured */}
      {safeMapEmbedUrl && (
        <div className="pt-2">
          <p className="gallery-label text-ink-soft mb-3">Location map</p>
          <PataBorder variant="frame">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-paper-deep">
              <iframe
                src={safeMapEmbedUrl}
                title={`${siteConfig.name} location map`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
            </div>
          </PataBorder>
        </div>
      )}
    </div>
  );

  return (
    <>
      <section className="pt-28 sm:pt-36 pb-20 sm:pb-24 bg-paper">
        <div className="gallery-container">
          {/* Asymmetric Editorial Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-8 max-w-[56ch]">
              <p className="gallery-label text-ink-soft">
                Contact &amp; Visit · {siteConfig.city}
              </p>
              <h1 className="gallery-h1 mt-4 text-ink">
                Write to the gallery
              </h1>
              <p className="mt-5 text-ink-soft leading-[1.68]">
                Enquire about a painting in the collection, discuss a custom
                commission or corporate gifting, or let us know when you would
                like to visit in Bhubaneswar.
              </p>
            </div>

            <div className="lg:col-span-4 lg:text-right flex flex-col lg:items-end justify-end gap-3 border-t lg:border-t-0 border-hairline pt-6 lg:pt-0">
              <p lang="or" className="font-odia text-2xl text-ink-soft/75">
                {siteConfig.odiaScript}
              </p>
              <p className="text-xs text-ink-soft leading-relaxed max-w-[30ch]">
                Looking for an artwork title before you write?
              </p>
              <Link
                href="/artworks"
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-ink hover:text-vermilion transition-colors underline underline-offset-4"
              >
                <span>Browse the collection</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <PataBorder variant="divider" className="my-10 lg:my-12" />

          {/* Interactive 4-pathway bar + Correspondence Folio + Curatorial Desk */}
          <Suspense fallback={<FormLoadingSkeleton />}>
            <ContactFormSection galleryDetails={galleryDetailsPlate} />
          </Suspense>
        </div>
      </section>

      {/* Architectural Full-Bleed Closing Band */}
      <section
        aria-labelledby="how-enquiries-work-heading"
        className="bg-forest text-paper py-16 sm:py-20 lg:py-24"
      >
        <div className="gallery-container space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div>
              <p className="gallery-label text-paper/70">Before you write</p>
              <h2
                id="how-enquiries-work-heading"
                className="gallery-h2 mt-3 text-paper"
              >
                How enquiries work
              </h2>
            </div>
            <p className="text-sm text-paper/75 max-w-[40ch] leading-relaxed">
              Every message goes directly to {siteConfig.name} in{' '}
              {siteConfig.city}.
            </p>
          </div>

          <PataBorder variant="divider" tone="forest" />

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
            {ENQUIRY_GUIDE_STEPS.map((step) => (
              <li key={step.index} className="space-y-3">
                <span className="gallery-label text-ochre tabular-nums">
                  {step.index}
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-light text-paper leading-snug">
                  {step.title}
                </h3>
                <p className="text-sm text-paper/80 leading-[1.72]">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
