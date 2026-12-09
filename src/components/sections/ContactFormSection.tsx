'use client';

import { useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Check, Heart } from 'lucide-react';
import { artworks } from '@/src/data/artworks';
import {
  mapQueryTypeToEnquiryType,
  type EnquiryType,
} from '@/src/lib/enquiry';
import { formatDimensionsCm } from '@/src/lib/gallery';
import { PataBorder } from '@/src/components/art/PataBorder';
import { EnquiryForm } from '@/src/components/ui/EnquiryForm';
import { useShortlist } from '@/src/components/shortlist/ShortlistProvider';
import { cn } from '@/lib/utils';

interface ContactPathway {
  index: string;
  title: string;
  enquiryType: EnquiryType;
  summary: string;
}

const CONTACT_PATHWAYS: ContactPathway[] = [
  {
    index: '01',
    title: 'Acquire a piece',
    enquiryType: 'Buy an artwork',
    summary: 'Availability, framing guidance, and artwork details.',
  },
  {
    index: '02',
    title: 'Commission',
    enquiryType: 'Commission a piece',
    summary: 'A Patachitra painted for your chosen story and wall proportion.',
  },
  {
    index: '03',
    title: 'Corporate gifting',
    enquiryType: 'Corporate gifting',
    summary: 'Traditional cloth paintings prepared for institutions and occasions.',
  },
  {
    index: '04',
    title: 'Gallery visit',
    enquiryType: 'Visit the gallery',
    summary: 'See the brushwork and mineral pigments up close in Bhubaneswar.',
  },
];

const HELPFUL_DETAILS = [
  {
    index: '01',
    label: 'Artwork title or theme',
    detail:
      'Mention a catalogue title (such as No. 001) or a narrative theme — Jagannath, Krishna Leela, Ramayana, Dashavatara, or Tree of Life.',
  },
  {
    index: '02',
    label: 'Wall proportions',
    detail:
      'If you are selecting for a room, sharing approximate wall width and height helps us suggest balanced scroll proportions.',
  },
  {
    index: '03',
    label: 'Viewing or presentation',
    detail:
      'Let us know if you would like to view paintings in Bhubaneswar or discuss framing and presentation options.',
  },
];

interface ContactFormSectionProps {
  galleryDetails: ReactNode;
}

export function ContactFormSection({
  galleryDetails,
}: ContactFormSectionProps) {
  const searchParams = useSearchParams();
  const rawType = searchParams.get('type');
  const rawArtwork = searchParams.get('artwork');

  const queryType = mapQueryTypeToEnquiryType(rawType);

  let queryArtwork = '';
  let querySlugs: string[] | undefined;
  if (rawArtwork) {
    const trimmed = rawArtwork.trim().slice(0, 180);
    const matched = artworks.find((a) => a.slug === trimmed);
    queryArtwork = matched ? matched.title : trimmed;
    if (matched) {
      querySlugs = [matched.slug];
    }
  }

  const [selectedType, setSelectedType] = useState<EnquiryType>(queryType);
  const [attachedArtwork, setAttachedArtwork] = useState<string | undefined>(
    undefined
  );
  const [attachedSlugs, setAttachedSlugs] = useState<string[] | undefined>(
    querySlugs
  );
  const [shortlistAttached, setShortlistAttached] = useState(false);

  const formCardRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const { savedArtworks, slugs: shortlistSlugs, count: shortlistCount } =
    useShortlist();

  const handleSelectPathway = (type: EnquiryType) => {
    setSelectedType(type);
    if (formCardRef.current) {
      const rect = formCardRef.current.getBoundingClientRect();
      if (rect.top < 80 || rect.top > window.innerHeight * 0.65) {
        formCardRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    }
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 180);
  };

  const handleAttachShortlist = () => {
    if (savedArtworks.length === 0) return;
    const titles = savedArtworks.map((a) => a.title).join(', ');
    setAttachedArtwork(titles);
    setAttachedSlugs(shortlistSlugs);
    setSelectedType('Buy an artwork');
    setShortlistAttached(true);
    nameInputRef.current?.focus({ preventScroll: true });
  };

  return (
    <div className="space-y-12 lg:space-y-16">
      {/* 4-Pathway Interactive Selector Bar */}
      <div
        role="group"
        aria-label="Choose an enquiry pathway"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-hairline divide-y sm:divide-y-0 sm:gap-px sm:bg-hairline"
      >
        {CONTACT_PATHWAYS.map((pathway) => {
          const isActive = selectedType === pathway.enquiryType;
          return (
            <button
              key={pathway.index}
              type="button"
              aria-pressed={isActive}
              onClick={() => handleSelectPathway(pathway.enquiryType)}
              className={cn(
                'group text-left p-5 sm:p-6 transition-colors duration-200 cursor-pointer flex flex-col justify-between gap-3 min-h-[120px] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vermilion',
                isActive
                  ? 'bg-paper-deep text-ink'
                  : 'bg-paper text-ink hover:bg-paper-deep/50'
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="gallery-label text-ink-soft tabular-nums">
                  {pathway.index}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-[6px] w-[6px] rotate-45 transition-colors duration-200',
                    isActive
                      ? 'bg-vermilion'
                      : 'bg-hairline-strong group-hover:bg-ochre'
                  )}
                />
              </div>

              <div>
                <p
                  className={cn(
                    'font-serif text-xl font-normal leading-snug transition-colors',
                    isActive
                      ? 'text-vermilion'
                      : 'text-ink group-hover:text-vermilion'
                  )}
                >
                  {pathway.title}
                </p>
                <p className="mt-1.5 text-xs text-ink-soft leading-relaxed">
                  {pathway.summary}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main 12-column asymmetric workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
        {/* Left: Archival Correspondence Folio */}
        <div
          ref={formCardRef}
          className="lg:col-span-7 scroll-mt-28"
        >
          <PataBorder variant="frame">
            <div className="bg-paper-deep/45 p-6 sm:p-8 lg:p-10 rounded-[2px]">
              {/* Correspondence Folio Header */}
              <div className="flex flex-wrap items-baseline justify-between gap-3 pb-6 mb-7 border-b border-hairline">
                <div>
                  <p className="gallery-label text-ink-soft">Correspondence</p>
                  <h2 className="mt-1.5 font-serif text-2xl sm:text-3xl font-light text-ink">
                    Send an enquiry
                  </h2>
                </div>
                <span className="gallery-label text-vermilion">
                  {selectedType}
                </span>
              </div>

              <EnquiryForm
                key={`${queryType}::${queryArtwork}`}
                defaultEnquiryType={queryType}
                defaultArtwork={queryArtwork}
                selectedType={selectedType}
                onTypeChange={(next) => setSelectedType(next)}
                externalArtwork={attachedArtwork}
                externalSlugs={attachedSlugs}
                nameInputRef={nameInputRef}
              />
            </div>
          </PataBorder>
        </div>

        {/* Right: Curatorial Desk Sidebar */}
        <aside className="lg:col-span-5 space-y-8">
          {/* Server-rendered Gallery Details Plate (null fields strictly hidden) */}
          {galleryDetails}

          {/* Auto-surfaced Saved Shortlist Quick-Attach Card */}
          {shortlistCount > 0 && (
            <div className="rounded-[2px] border border-hairline bg-paper-deep/65 p-6 sm:p-7 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="gallery-label text-vermilion flex items-center gap-1.5">
                    <Heart
                      className="h-3.5 w-3.5 fill-vermilion text-vermilion"
                      aria-hidden="true"
                    />
                    <span>Saved shortlist</span>
                  </p>
                  <h3 className="mt-1.5 font-serif text-xl font-normal text-ink tabular-nums">
                    {shortlistCount}{' '}
                    {shortlistCount === 1 ? 'piece' : 'pieces'} ready to
                    reference
                  </h3>
                </div>
              </div>

              <ul className="divide-y divide-hairline border-y border-hairline">
                {savedArtworks.map((piece) => (
                  <li
                    key={piece.slug}
                    className="py-2.5 flex items-baseline justify-between gap-3 text-sm"
                  >
                    <Link
                      href={`/artworks/${piece.slug}`}
                      className="text-ink hover:text-vermilion transition-colors truncate"
                    >
                      {piece.title}
                    </Link>
                    <span className="text-xs text-ink-soft tabular-nums shrink-0">
                      {formatDimensionsCm(piece.dimensionsCm)}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={handleAttachShortlist}
                className={cn(
                  'w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-[2px] border text-sm font-medium transition-colors cursor-pointer',
                  shortlistAttached
                    ? 'border-ink bg-ink text-paper'
                    : 'border-ink bg-paper text-ink hover:bg-ink hover:text-paper'
                )}
              >
                {shortlistAttached ? (
                  <>
                    <Check className="h-4 w-4 text-ochre" aria-hidden="true" />
                    <span>Attached to this enquiry</span>
                  </>
                ) : (
                  <span>
                    Attach{' '}
                    {shortlistCount === 1
                      ? 'this piece'
                      : `all ${shortlistCount} pieces`}{' '}
                    to enquiry
                  </span>
                )}
              </button>
            </div>
          )}

          {/* Curatorial Margin Note: What Helps Us Respond */}
          <div className="rounded-[2px] border border-hairline bg-paper p-6 sm:p-7 space-y-5">
            <div>
              <p className="gallery-label text-ink-soft">Correspondence note</p>
              <h3 className="mt-1.5 font-serif text-xl font-normal text-ink">
                Helpful details to include
              </h3>
            </div>

            <ol className="divide-y divide-hairline border-t border-hairline">
              {HELPFUL_DETAILS.map((item) => (
                <li
                  key={item.index}
                  className="py-4 last:pb-0 flex items-start gap-4"
                >
                  <span className="gallery-label text-ochre tabular-nums pt-0.5 shrink-0">
                    {item.index}
                  </span>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-ink">{item.label}</p>
                    <p className="text-xs text-ink-soft leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
