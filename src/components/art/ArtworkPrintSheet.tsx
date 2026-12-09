import type { Artwork } from '@/src/data/artworks';
import type { Category } from '@/src/data/categories';
import { siteConfig } from '@/src/config/site';
import { copy } from '@/src/config/copy';
import { formatDimensionsCm, formatPrice } from '@/src/lib/gallery';
import { ArtImage } from './ArtImage';

interface ArtworkPrintSheetProps {
  artwork: Artwork;
  category: Category;
  accessionNo: string | null;
}

/**
 * Single A4 archival gallery tear-sheet rendered strictly for @media print.
 * Shows uncropped artwork on mat, full metadata, story, and non-null gallery contact fields.
 */
export function ArtworkPrintSheet({
  artwork,
  category,
  accessionNo,
}: ArtworkPrintSheetProps) {
  const primaryImage = artwork.images[0];
  const dimensions = formatDimensionsCm(artwork.dimensionsCm);
  const priceText = formatPrice(artwork.price);
  const statusText = copy.common.status[artwork.status];

  const contactParts = [
    siteConfig.address,
    siteConfig.hours,
    siteConfig.phone,
    siteConfig.email,
    siteConfig.siteUrl,
  ].filter((val): val is string => Boolean(val));

  return (
    <article
      aria-hidden="true"
      className="print-only-sheet hidden print:flex flex-col justify-between min-h-[268mm] bg-paper text-ink"
    >
      <div>
        {/* Gallery header */}
        <header className="flex items-baseline justify-between border-b border-hairline pb-4">
          <div>
            <p className="font-serif text-2xl font-light tracking-[0.04em] text-ink">
              {siteConfig.name}
            </p>
            <p className="mt-1 text-xs uppercase tracking-[0.14em] text-ink-soft">
              {siteConfig.city}
            </p>
          </div>
          <p lang="or" className="font-odia text-lg text-ink-soft">
            {siteConfig.odiaScript}
          </p>
        </header>

        {/* Uncropped artwork on archival mat */}
        <div className="my-7 border border-hairline p-5 bg-paper-deep">
          <div className="max-h-[125mm] mx-auto max-w-[155mm]">
            <ArtImage
              src={primaryImage.src}
              alt={primaryImage.alt}
              w={primaryImage.w}
              h={primaryImage.h}
              seed={artwork.slug}
              dimensionsLabel={dimensions}
              priority
            />
          </div>
        </div>

        {/* Title & museum caption plate */}
        <div className="space-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-ink-soft">
              {accessionNo ? `${accessionNo} · ` : ''}
              {category.name}
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-light text-ink leading-tight">
              {artwork.title}
            </h2>
          </div>

          <dl className="grid grid-cols-2 gap-x-8 gap-y-2.5 border-y border-hairline py-4 text-xs">
            <div>
              <dt className="uppercase tracking-[0.12em] text-ink-soft">
                {copy.artworkDetail.fields.medium}
              </dt>
              <dd className="mt-0.5 text-sm text-ink">{artwork.medium}</dd>
            </div>

            <div>
              <dt className="uppercase tracking-[0.12em] text-ink-soft">
                {copy.artworkDetail.fields.dimensions}
              </dt>
              <dd className="mt-0.5 text-sm text-ink tabular-nums">
                {dimensions}
              </dd>
            </div>

            {artwork.artist && (
              <div>
                <dt className="uppercase tracking-[0.12em] text-ink-soft">
                  {copy.artworkDetail.fields.artist}
                </dt>
                <dd className="mt-0.5 text-sm text-ink">{artwork.artist}</dd>
              </div>
            )}

            {artwork.year && (
              <div>
                <dt className="uppercase tracking-[0.12em] text-ink-soft">
                  {copy.artworkDetail.fields.year}
                </dt>
                <dd className="mt-0.5 text-sm text-ink tabular-nums">
                  {artwork.year}
                </dd>
              </div>
            )}

            <div>
              <dt className="uppercase tracking-[0.12em] text-ink-soft">
                {copy.artworkDetail.fields.price}
              </dt>
              <dd className="mt-0.5 text-sm text-ink tabular-nums">
                {priceText}
              </dd>
            </div>

            <div>
              <dt className="uppercase tracking-[0.12em] text-ink-soft">
                {copy.artworkDetail.fields.status}
              </dt>
              <dd className="mt-0.5 text-sm font-medium text-ink">
                {statusText}
              </dd>
            </div>
          </dl>

          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-ink-soft mb-1.5">
              {copy.artworkDetail.fields.notes}
            </p>
            <p className="text-sm leading-relaxed text-ink-soft max-w-[65ch]">
              {artwork.story}
            </p>
          </div>
        </div>
      </div>

      {/* Footer with ONLY non-null contact details */}
      <footer className="mt-8 border-t border-hairline pt-3 text-xs text-ink-soft flex flex-wrap items-center justify-between gap-2">
        <span>
          {siteConfig.name} · {siteConfig.city}
        </span>
        {contactParts.length > 0 && (
          <span>{contactParts.join(' · ')}</span>
        )}
      </footer>
    </article>
  );
}
