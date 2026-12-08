import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '@/src/config/site';
import {
  buildWhatsAppUrl,
  hasAnySocial,
  isSafeHttpsUrl,
} from '@/src/lib/gallery';
import { PataBorder } from '@/src/components/art/PataBorder';
import { ContactFormSection } from '@/src/components/sections/ContactFormSection';
import { GalleryLinkButton } from '@/src/components/ui/GalleryButton';

const CONTACT_DESC = `Enquire about an artwork, commission a Patachitra piece, discuss corporate gifting, or plan a visit to ${siteConfig.name} in Bhubaneswar.`;

export const metadata: Metadata = {
  title: 'Contact & Visit',
  description: CONTACT_DESC,
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: `Contact & Visit | ${siteConfig.name}`,
    description: CONTACT_DESC,
    type: 'website',
    url: '/contact',
  },
  twitter: {
    card: 'summary_large_image',
    title: `Contact & Visit | ${siteConfig.name}`,
    description: CONTACT_DESC,
  },
};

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

  return (
    <section className="pt-28 sm:pt-36 pb-20 sm:pb-28 bg-paper">
      <div className="gallery-container">
        {/* Header */}
        <div className="max-w-[54ch]">
          <p className="gallery-label text-ink-soft">
            Contact &amp; Visit · {siteConfig.city}
          </p>
          <h1 className="gallery-h1 mt-4 text-ink">Write to the gallery</h1>
          <p className="mt-5 text-ink-soft leading-[1.68]">
            Enquire about a painting in the collection, discuss a custom
            commission or corporate gifting, or let us know when you would like
            to visit in Bhubaneswar.
          </p>
        </div>

        <PataBorder variant="divider" className="my-12 lg:my-16" />

        {/* Asymmetric 12-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left: Enquiry Form */}
          <div className="lg:col-span-7">
            <h2 className="font-serif text-2xl sm:text-3xl font-light text-ink mb-6">
              Send an enquiry
            </h2>

            <Suspense
              fallback={
                <div className="py-8 text-sm text-ink-soft">
                  Loading enquiry form…
                </div>
              }
            >
              <ContactFormSection />
            </Suspense>
          </div>

          {/* Right: Gallery details (all null fields strictly hidden) */}
          <aside className="lg:col-span-5 lg:pl-10 lg:border-l border-hairline space-y-10">
            <div>
              <p className="gallery-label text-ink-soft">The gallery</p>
              <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-light text-ink">
                {siteConfig.name}
              </h2>
              <p className="mt-2 text-ink-soft">{siteConfig.city}</p>
            </div>

            {hasDirectDetails ? (
              <dl className="divide-y divide-hairline border-y border-hairline">
                {siteConfig.address && (
                  <div className="py-4 space-y-1">
                    <dt className="gallery-label text-ink-soft">Address</dt>
                    <dd className="text-ink">{siteConfig.address}</dd>
                  </div>
                )}

                {siteConfig.hours && (
                  <div className="py-4 space-y-1">
                    <dt className="gallery-label text-ink-soft">Hours</dt>
                    <dd className="text-ink">{siteConfig.hours}</dd>
                  </div>
                )}

                {siteConfig.phone && (
                  <div className="py-4 space-y-1">
                    <dt className="gallery-label text-ink-soft">Phone</dt>
                    <dd>
                      <a
                        href={`tel:${siteConfig.phone}`}
                        className="text-ink hover:text-vermilion transition-colors"
                      >
                        {siteConfig.phone}
                      </a>
                    </dd>
                  </div>
                )}

                {siteConfig.email && (
                  <div className="py-4 space-y-1">
                    <dt className="gallery-label text-ink-soft">Email</dt>
                    <dd>
                      <a
                        href={`mailto:${siteConfig.email}`}
                        className="text-ink hover:text-vermilion transition-colors break-all"
                      >
                        {siteConfig.email}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            ) : (
              <div className="border-y border-hairline py-6">
                <p className="text-sm text-ink-soft leading-relaxed">
                  Full street address, visiting hours and direct phone and
                  WhatsApp contacts for {siteConfig.name} in {siteConfig.city}{' '}
                  will be published here shortly.
                </p>
              </div>
            )}

            {(whatsappUrl || siteConfig.mapsUrl) && (
              <div className="flex flex-wrap items-center gap-4">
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
              <div className="space-y-3">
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
          </aside>
        </div>
      </div>
    </section>
  );
}
