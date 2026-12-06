import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '@/src/config/site';
import { PataBorder } from '@/src/components/art/PataBorder';
import { GalleryLinkButton } from '@/src/components/ui/GalleryButton';

export function VisitSection() {
  const hasDetails = Boolean(
    siteConfig.address ||
      siteConfig.hours ||
      siteConfig.phone ||
      siteConfig.email
  );

  return (
    <section
      aria-labelledby="visit-gallery-heading"
      className="gallery-section bg-paper"
    >
      <div className="gallery-container">
        <PataBorder variant="divider" className="mb-14 lg:mb-20" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <p className="gallery-label text-ink-soft">Visit the gallery</p>
            <h2 id="visit-gallery-heading" className="gallery-h2 mt-3 text-ink">
              See the brushwork up close
            </h2>
            <p className="mt-4 text-ink-soft">{siteConfig.city}</p>
          </div>

          <div className="lg:col-span-7 lg:pl-8 lg:border-l border-hairline">
            {hasDetails ? (
              <dl className="divide-y divide-hairline border-y border-hairline">
                {siteConfig.address && (
                  <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="gallery-label text-ink-soft">Address</dt>
                    <dd className="sm:col-span-2 text-ink">
                      {siteConfig.address}
                    </dd>
                  </div>
                )}
                {siteConfig.hours && (
                  <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="gallery-label text-ink-soft">Hours</dt>
                    <dd className="sm:col-span-2 text-ink">
                      {siteConfig.hours}
                    </dd>
                  </div>
                )}
                {siteConfig.phone && (
                  <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="gallery-label text-ink-soft">Phone</dt>
                    <dd className="sm:col-span-2">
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
                  <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="gallery-label text-ink-soft">Email</dt>
                    <dd className="sm:col-span-2">
                      <a
                        href={`mailto:${siteConfig.email}`}
                        className="text-ink hover:text-vermilion transition-colors"
                      >
                        {siteConfig.email}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="max-w-[52ch] text-ink-soft">
                {siteConfig.name} welcomes collectors, designers and visitors in{' '}
                {siteConfig.city}. Full street address and visiting hours will
                be published here shortly.
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-6">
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

              <GalleryLinkButton href="/contact?type=visit" variant="ghost">
                Plan a gallery visit
              </GalleryLinkButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
