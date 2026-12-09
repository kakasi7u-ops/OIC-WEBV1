'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Frame,
  Maximize2,
  Printer,
} from 'lucide-react';
import { artworks, type Artwork } from '@/src/data/artworks';
import type { Category } from '@/src/data/categories';
import { siteConfig } from '@/src/config/site';
import {
  buildWhatsAppUrl,
  formatDimensionsCm,
  formatPrice,
} from '@/src/lib/gallery';
import { CursorZone } from '@/src/components/ui/CursorLabel';
import { ShortlistButton } from '@/src/components/shortlist/ShortlistButton';
import { ArtImage } from './ArtImage';
import { PataBorder } from './PataBorder';
import { ArtworkCard } from './ArtworkCard';
import { ArtworkPrintSheet } from './ArtworkPrintSheet';
import { EnquireSheet } from '@/src/components/ui/EnquireSheet';
import { cn } from '@/lib/utils';

const ArtworkLightbox = dynamic(
  () => import('./ArtworkLightbox').then((mod) => mod.ArtworkLightbox),
  { ssr: false }
);

const RoomViewer = dynamic(
  () => import('./RoomViewer').then((mod) => mod.RoomViewer),
  { ssr: false }
);

interface ArtworkDetailViewProps {
  artwork: Artwork;
  category: Category;
  relatedArtworks: Artwork[];
}

export function ArtworkDetailView({
  artwork,
  category,
  relatedArtworks,
}: ArtworkDetailViewProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [roomViewerOpen, setRoomViewerOpen] = useState(false);
  const [enquireOpen, setEnquireOpen] = useState(false);

  const lightboxTriggerRef = useRef<HTMLButtonElement>(null);
  const roomViewerTriggerRef = useRef<HTMLButtonElement>(null);
  const enquireTriggerRef = useRef<HTMLButtonElement>(null);

  const hasDimensions = Boolean(
    artwork.dimensionsCm &&
      artwork.dimensionsCm.width > 0 &&
      artwork.dimensionsCm.height > 0
  );
  const dimensions = formatDimensionsCm(artwork.dimensionsCm);
  const priceText = formatPrice(artwork.price);
  const currentImage = artwork.images[activeImageIndex] ?? artwork.images[0];
  const catalogIndex = artworks.findIndex((a) => a.slug === artwork.slug);
  const accessionNo =
    catalogIndex >= 0
      ? `No. ${String(catalogIndex + 1).padStart(3, '0')}`
      : null;

  const sharePath = `/artworks/${artwork.slug}`;
  const shareUrl = siteConfig.siteUrl
    ? `${siteConfig.siteUrl.replace(/\/$/, '')}${sharePath}`
    : sharePath;
  const whatsappHref = buildWhatsAppUrl(
    siteConfig.whatsapp,
    `Hi, I'm interested in '${artwork.title}' ${shareUrl}`
  );

  const statusText =
    artwork.status === 'available'
      ? 'Available'
      : artwork.status === 'reserved'
        ? 'Reserved'
        : 'Sold';

  const handlePrintSheet = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <>
      <div className="print:hidden pt-28 sm:pt-32 lg:pt-36 pb-20 lg:pb-28">
        <div className="gallery-container">
          {/* Quiet breadcrumb navigation */}
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex flex-wrap items-center gap-3 text-xs text-ink-soft"
          >
            <Link
              href="/artworks"
              className="inline-flex items-center gap-1.5 min-h-[36px] text-ink hover:text-vermilion transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All artworks
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={`/artworks?category=${category.slug}`}
              className="min-h-[36px] inline-flex items-center hover:text-vermilion transition-colors"
            >
              {category.name}
            </Link>
          </nav>

          {/* Main 2-column gallery detail view */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left 7 columns: Uncropped artwork viewer + thumbnails */}
            <div className="lg:col-span-7">
              <PataBorder
                variant="frame"
                prominent
                className="bg-paper wall-hang-shadow"
              >
                <div className="relative bg-paper-deep p-4 sm:p-8 lg:p-10">
                  <CursorZone label="View">
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      aria-label={`Inspect ${artwork.title} full screen`}
                      className="block w-full text-left cursor-zoom-in focus-visible:outline-none"
                    >
                      <ArtImage
                        src={currentImage.src}
                        alt={currentImage.alt}
                        w={currentImage.w}
                        h={currentImage.h}
                        seed={`${artwork.slug}-${activeImageIndex}`}
                        dimensionsLabel={dimensions}
                        priority
                      />
                    </button>
                  </CursorZone>

                  <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                    {hasDimensions && (
                      <button
                        ref={roomViewerTriggerRef}
                        type="button"
                        onClick={() => setRoomViewerOpen(true)}
                        className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-[2px] border border-hairline bg-paper text-xs font-medium tracking-[0.04em] text-ink hover:border-vermilion hover:text-vermilion active:translate-y-px transition-[color,border-color,transform] duration-200 cursor-pointer"
                      >
                        <Frame className="h-3.5 w-3.5" aria-hidden="true" />
                        See it in a room
                      </button>
                    )}

                    <button
                      ref={lightboxTriggerRef}
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-[2px] border border-hairline bg-paper text-xs font-medium tracking-[0.04em] text-ink hover:border-vermilion hover:text-vermilion active:translate-y-px transition-[color,border-color,transform] duration-200 cursor-pointer"
                    >
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Inspect full screen
                    </button>
                  </div>
                </div>
              </PataBorder>

              {/* Thumbnail strip (when multiple views exist) */}
              {artwork.images.length > 1 && (
                <div
                  role="group"
                  aria-label="Artwork views"
                  className="mt-4 flex items-center gap-3 overflow-x-auto no-scrollbar pb-1"
                >
                  {artwork.images.map((img, idx) => {
                    const selected = idx === activeImageIndex;
                    return (
                      <button
                        key={`${artwork.slug}-thumb-${idx}`}
                        type="button"
                        onClick={() => setActiveImageIndex(idx)}
                        aria-label={`View image ${idx + 1} of ${artwork.images.length}`}
                        aria-pressed={selected}
                        className={cn(
                          'w-20 shrink-0 rounded-[2px] border p-1 bg-paper transition-colors cursor-pointer',
                          selected
                            ? 'border-vermilion'
                            : 'border-hairline hover:border-ink'
                        )}
                      >
                        <ArtImage
                          src={img.src}
                          alt=""
                          w={img.w}
                          h={img.h}
                          seed={`${artwork.slug}-${idx}`}
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right 5 columns: Museum caption plate, story & enquiry actions */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {accessionNo && (
                  <span className="gallery-label text-ink-soft/80 tabular-nums">
                    {accessionNo}
                  </span>
                )}
                {accessionNo && (
                  <span aria-hidden="true" className="text-hairline-strong">
                    /
                  </span>
                )}
                <Link
                  href={`/artworks?category=${category.slug}`}
                  className="gallery-label text-vermilion hover:text-ink transition-colors"
                >
                  {category.name}
                </Link>
              </div>

              <h1 className="mt-3 font-serif font-light text-[clamp(2rem,1.2rem+2.8vw,3.5rem)] leading-[1.06] tracking-[-0.02em] text-ink text-balance">
                {artwork.title}
              </h1>

              {/* Museum caption plate (accession metadata grid) */}
              <dl className="mt-7 border-y border-hairline divide-y divide-hairline text-sm">
                <div className="py-3.5 grid grid-cols-3 gap-4">
                  <dt className="gallery-label text-ink-soft self-center">
                    Medium
                  </dt>
                  <dd className="col-span-2 text-ink">{artwork.medium}</dd>
                </div>

                <div className="py-3.5 grid grid-cols-3 gap-4">
                  <dt className="gallery-label text-ink-soft self-center">
                    Dimensions
                  </dt>
                  <dd className="col-span-2 text-ink tabular-nums">
                    {dimensions}
                  </dd>
                </div>

                {artwork.artist && (
                  <div className="py-3.5 grid grid-cols-3 gap-4">
                    <dt className="gallery-label text-ink-soft self-center">
                      Artist
                    </dt>
                    <dd className="col-span-2 text-ink">{artwork.artist}</dd>
                  </div>
                )}

                {artwork.year && (
                  <div className="py-3.5 grid grid-cols-3 gap-4">
                    <dt className="gallery-label text-ink-soft self-center">
                      Year
                    </dt>
                    <dd className="col-span-2 text-ink tabular-nums">
                      {artwork.year}
                    </dd>
                  </div>
                )}

                <div className="py-3.5 grid grid-cols-3 gap-4">
                  <dt className="gallery-label text-ink-soft self-center">
                    Price
                  </dt>
                  <dd className="col-span-2 text-ink tabular-nums">
                    {priceText}
                  </dd>
                </div>

                <div className="py-3.5 grid grid-cols-3 gap-4">
                  <dt className="gallery-label text-ink-soft self-center">
                    Status
                  </dt>
                  <dd
                    className={cn(
                      'col-span-2 font-medium',
                      artwork.status === 'available'
                        ? 'text-forest'
                        : 'text-vermilion'
                    )}
                  >
                    {statusText}
                  </dd>
                </div>
              </dl>

              {/* Artwork story */}
              <div className="mt-7">
                <p className="gallery-label text-ink-soft mb-2.5">The story</p>
                <p className="max-w-[65ch] text-ink-soft leading-relaxed">
                  {artwork.story}
                </p>
              </div>

              {/* Primary conversion + collector actions */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  ref={enquireTriggerRef}
                  type="button"
                  onClick={() => setEnquireOpen(true)}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center min-h-[48px] px-7 py-3 rounded-[2px] bg-vermilion text-paper text-sm font-medium tracking-[0.03em] hover:bg-ink active:translate-y-px active:scale-[0.99] transition-[background-color,transform] duration-200 cursor-pointer whitespace-nowrap"
                >
                  Enquire about this piece
                </button>

                <ShortlistButton
                  slug={artwork.slug}
                  title={artwork.title}
                  variant="detail"
                />

                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-[2px] border border-hairline bg-paper text-sm font-medium text-ink hover:border-ink active:translate-y-px active:scale-[0.99] transition-[border-color,color,transform] duration-200 whitespace-nowrap"
                  >
                    WhatsApp
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>

              {/* Quiet utility row: Print A4 artwork sheet */}
              <div className="mt-4 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handlePrintSheet}
                  className="inline-flex items-center gap-2 min-h-[40px] text-xs font-medium tracking-[0.04em] text-ink-soft hover:text-vermilion transition-colors cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Print artwork sheet</span>
                </button>

                <p className="text-xs text-ink-soft">
                  Viewings by appointment in {siteConfig.city}.
                </p>
              </div>
            </div>
          </div>

          {/* Related works (same category) */}
          {relatedArtworks.length > 0 && (
            <section
              aria-labelledby="related-works-heading"
              className="mt-20 lg:mt-28"
            >
              <PataBorder variant="divider" className="mb-14 lg:mb-16" />

              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div>
                  <p className="gallery-label text-ink-soft">Same theme</p>
                  <h2
                    id="related-works-heading"
                    className="gallery-h2 mt-2.5 text-ink"
                  >
                    More from {category.name}
                  </h2>
                </div>

                <Link
                  href={`/artworks?category=${category.slug}`}
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-medium text-ink border-b border-hairline hover:border-vermilion hover:text-vermilion transition-colors self-start sm:self-auto whitespace-nowrap"
                >
                  View theme
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10 items-start">
                {relatedArtworks.map((related, idx) => (
                  <ArtworkCard
                    key={related.slug}
                    artwork={related}
                    index={idx}
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        <ArtworkLightbox
          open={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          title={artwork.title}
          dimensionsLabel={dimensions}
          seed={artwork.slug}
          images={artwork.images}
          activeIndex={activeImageIndex}
          onSelectIndex={setActiveImageIndex}
          returnFocusRef={lightboxTriggerRef}
        />

        {hasDimensions && (
          <RoomViewer
            open={roomViewerOpen}
            onClose={() => setRoomViewerOpen(false)}
            artwork={artwork}
            activeImageIndex={activeImageIndex}
            returnFocusRef={roomViewerTriggerRef}
          />
        )}

        <EnquireSheet
          open={enquireOpen}
          onClose={() => setEnquireOpen(false)}
          artworkTitle={artwork.title}
          artworkDimensions={dimensions}
          artworkSlugs={[artwork.slug]}
          defaultEnquiryType="Buy an artwork"
          returnFocusRef={enquireTriggerRef}
        />
      </div>

      {/* Dedicated single-A4 print tear-sheet */}
      <ArtworkPrintSheet
        artwork={artwork}
        category={category}
        accessionNo={accessionNo}
      />
    </>
  );
}
