'use client';

import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Maximize2 } from 'lucide-react';
import { copy } from '@/src/config/copy';
import { artworks, type Artwork } from '@/src/data/artworks';
import type { JournalBlock } from '@/src/data/posts';
import {
  extractPostHeadings,
  splitOpeningLeadIn,
} from '@/src/lib/journal';
import { formatDimensionsCm, formatPrice } from '@/src/lib/gallery';
import { EASE_GALLERY, VIEWPORT_ONCE } from '@/src/lib/motion';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { ArtImage } from '@/src/components/art/ArtImage';
import { PataBorder } from '@/src/components/art/PataBorder';
import { ShortlistButton } from '@/src/components/shortlist/ShortlistButton';
import { cn } from '@/lib/utils';

export interface JournalBlockRendererProps {
  blocks: JournalBlock[];
  postSlug: string;
  onOpenLightbox: (key: string, triggerEl: HTMLElement | null) => void;
  onEnquireArtwork: (artwork: Artwork, triggerEl: HTMLElement | null) => void;
}

const SAFE_URL_PATTERN = /^(https?:\/\/|\/(?!\/))/i;

/**
 * Safely parses inline markdown tokens (**bold**, *italic*, [label](url))
 * into React nodes without using dangerouslySetInnerHTML.
 */
function renderInlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  const tokenRegex =
    /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (!part) return null;

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (SAFE_URL_PATTERN.test(href.trim())) {
        const external = /^https?:\/\//i.test(href.trim());
        if (external) {
          return (
            <a
              key={key}
              href={href.trim()}
              target="_blank"
              rel="noopener noreferrer"
            >
              {label}
            </a>
          );
        }
        return (
          <Link key={key} href={href.trim()}>
            {label}
          </Link>
        );
      }
      return <Fragment key={key}>{label}</Fragment>;
    }

    const strongMatch = part.match(/^\*\*([^*]+)\*\*$/);
    if (strongMatch) {
      return (
        <strong key={key} className="font-semibold text-ink">
          {strongMatch[1]}
        </strong>
      );
    }

    const emMatch = part.match(/^\*([^*]+)\*$/);
    if (emMatch) {
      return (
        <em key={key} className="italic">
          {emMatch[1]}
        </em>
      );
    }

    return <Fragment key={key}>{part}</Fragment>;
  });
}

function renderMarkdownBlock(content: string, blockKey: string): ReactNode {
  const sections = content
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  return (
    <div className="space-y-5">
      {sections.map((chunk, sIdx) => {
        const key = `${blockKey}-md-${sIdx}`;
        if (chunk.startsWith('### ')) {
          return (
            <h3
              key={key}
              className="mt-8 font-serif text-xl sm:text-2xl font-normal leading-snug text-ink"
            >
              {renderInlineMarkdown(chunk.slice(4).trim(), key)}
            </h3>
          );
        }
        if (chunk.startsWith('## ')) {
          return (
            <h2
              key={key}
              className="mt-10 font-serif text-2xl sm:text-[1.875rem] font-light leading-tight text-ink"
            >
              {renderInlineMarkdown(chunk.slice(3).trim(), key)}
            </h2>
          );
        }
        const lines = chunk.split('\n').map((l) => l.trim());
        if (lines.every((l) => l.startsWith('- ') || l.startsWith('* '))) {
          return (
            <ul key={key} className="space-y-3 pl-1">
              {lines.map((line, lIdx) => (
                <li key={`${key}-li-${lIdx}`} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-[0.72em] h-[5px] w-[5px] shrink-0 rotate-45 bg-ochre"
                  />
                  <span>
                    {renderInlineMarkdown(line.slice(2).trim(), `${key}-${lIdx}`)}
                  </span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={key}>{renderInlineMarkdown(chunk, key)}</p>
        );
      })}
    </div>
  );
}

export function JournalBlockRenderer({
  blocks,
  postSlug,
  onOpenLightbox,
  onEnquireArtwork,
}: JournalBlockRendererProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  // Map heading block indices to exact deduplicated TOC IDs
  const headings = extractPostHeadings(blocks);
  const headingIdByBlockIndex = new Map<number, string>();
  let headingCursor = 0;
  blocks.forEach((block, idx) => {
    if (block.type === 'heading' && headings[headingCursor]) {
      headingIdByBlockIndex.set(idx, headings[headingCursor].id);
      headingCursor += 1;
    }
  });

  const firstParagraphIndex = blocks.findIndex((b) => b.type === 'paragraph');

  return (
    <div className="journal-prose-body space-y-6 sm:space-y-7">
      {blocks.map((block, idx) => {
        const key = `${postSlug}-block-${idx}`;

        switch (block.type) {
          case 'paragraph': {
            if (idx === firstParagraphIndex) {
              const { leadPhrase, rest } = splitOpeningLeadIn(block.text);
              return (
                <p key={key}>
                  <span className="font-sans text-[0.76em] font-medium uppercase tracking-[0.14em] text-ink mr-1">
                    {leadPhrase}
                  </span>
                  {rest ? ` ${rest}` : null}
                </p>
              );
            }
            return <p key={key}>{block.text}</p>;
          }

          case 'heading': {
            const headingId = headingIdByBlockIndex.get(idx);
            if (block.level === 3) {
              return (
                <h3
                  key={key}
                  id={headingId}
                  className="pt-4 scroll-mt-[104px] font-serif text-[1.375rem] sm:text-[1.625rem] font-normal leading-[1.22] tracking-[-0.01em] text-ink"
                >
                  {block.text}
                </h3>
              );
            }
            return (
              <h2
                key={key}
                id={headingId}
                className="pt-6 scroll-mt-[104px] font-serif text-[1.75rem] sm:text-[2.125rem] font-light leading-[1.15] tracking-[-0.015em] text-ink"
              >
                {block.text}
              </h2>
            );
          }

          case 'quote': {
            return (
              <figure
                key={key}
                className="my-10 border-y border-hairline py-7 sm:py-8 print-avoid-break"
              >
                <div className="mb-4 flex items-center gap-2.5" aria-hidden="true">
                  <span className="h-px w-6 bg-hairline" />
                  <span className="h-[6px] w-[6px] rotate-45 bg-vermilion" />
                  <span className="h-px w-6 bg-hairline" />
                </div>
                <blockquote className="gallery-quote font-serif italic font-light text-[1.375rem] sm:text-[1.75rem] leading-[1.38] tracking-[-0.01em] text-ink">
                  “{block.text}”
                </blockquote>
                {block.attribution && (
                  <figcaption className="mt-4 font-sans text-xs uppercase tracking-[0.14em] text-ink-soft">
                    — {block.attribution}
                  </figcaption>
                )}
              </figure>
            );
          }

          case 'image': {
            const lightboxKey = `block-${idx}`;
            return (
              <motion.figure
                key={key}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={VIEWPORT_ONCE}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.65,
                  ease: EASE_GALLERY,
                }}
                className="my-10 sm:-mx-4 lg:-mx-6 xl:mx-0 print-avoid-break"
              >
                <button
                  type="button"
                  onClick={(e) => onOpenLightbox(lightboxKey, e.currentTarget)}
                  aria-label={copy.journal.inspectImageAriaLabel(block.alt)}
                  className="group relative block w-full text-left rounded-[2px] border border-hairline bg-paper p-2 sm:p-3 wall-hang-shadow cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                >
                  <ArtImage
                    src={block.src}
                    alt={block.alt}
                    w={block.w}
                    h={block.h}
                    seed={`${postSlug}-img-${idx}`}
                    dimensionsLabel={copy.journal.archivalStudy}
                  />
                  <span
                    aria-hidden="true"
                    className="no-print absolute bottom-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-[2px] border border-hairline bg-paper/95 px-2.5 py-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.12em] text-ink opacity-90 group-hover:opacity-100 group-hover:border-vermilion group-hover:text-vermilion transition-colors"
                  >
                    <Maximize2 className="h-3 w-3" />
                    <span>{copy.journal.inspect}</span>
                  </span>
                </button>
                {block.caption && (
                  <figcaption className="mt-3 font-sans text-xs sm:text-[0.8125rem] leading-relaxed text-ink-soft">
                    {block.caption}
                  </figcaption>
                )}
              </motion.figure>
            );
          }

          case 'imagePair': {
            return (
              <motion.figure
                key={key}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={VIEWPORT_ONCE}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.65,
                  ease: EASE_GALLERY,
                }}
                className="my-10 sm:-mx-4 lg:-mx-6 xl:mx-0 print-avoid-break"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  {block.images.map((img, pairIdx) => {
                    const lightboxKey = `block-${idx}-${pairIdx}`;
                    return (
                      <button
                        key={`${key}-pair-${pairIdx}`}
                        type="button"
                        onClick={(e) =>
                          onOpenLightbox(lightboxKey, e.currentTarget)
                        }
                        aria-label={copy.journal.inspectImageAriaLabel(img.alt)}
                        className="group relative block w-full text-left rounded-[2px] border border-hairline bg-paper p-2 wall-hang-shadow cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                      >
                        <ArtImage
                          src={img.src}
                          alt={img.alt}
                          w={img.w}
                          h={img.h}
                          seed={`${postSlug}-pair-${idx}-${pairIdx}`}
                          dimensionsLabel={
                            pairIdx === 0
                              ? copy.journal.plateOne
                              : copy.journal.plateTwo
                          }
                        />
                        <span
                          aria-hidden="true"
                          className="no-print absolute bottom-3.5 right-3.5 z-20 inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-hairline bg-paper/95 text-ink opacity-90 group-hover:border-vermilion group-hover:text-vermilion transition-colors"
                        >
                          <Maximize2 className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    );
                  })}
                </div>
                {block.caption && (
                  <figcaption className="mt-3 font-sans text-xs sm:text-[0.8125rem] leading-relaxed text-ink-soft">
                    {block.caption}
                  </figcaption>
                )}
              </motion.figure>
            );
          }

          case 'artwork': {
            const catalogIdx = artworks.findIndex((a) => a.slug === block.slug);
            const piece = catalogIdx >= 0 ? artworks[catalogIdx] : null;
            if (!piece) return null;

            const primaryImage = piece.images[0];
            const dimensions = formatDimensionsCm(piece.dimensionsCm);
            const priceText = formatPrice(piece.price);
            const accessionNo = copy.common.accessionNumber(catalogIdx);

            return (
              <aside
                key={key}
                aria-label={copy.journal.artworkInFocusAriaLabel(piece.title)}
                className="my-10 sm:-mx-4 xl:mx-0 rounded-[2px] border border-hairline bg-paper-deep/45 p-4 sm:p-6 print-avoid-break"
              >
                <div className="flex items-center justify-between gap-3 border-b border-hairline pb-3 mb-5">
                  <span className="gallery-label text-vermilion">
                    {copy.journal.artworkInFocus}
                  </span>
                  <span className="gallery-label text-ink-soft tabular-nums">
                    {accessionNo}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-5 sm:gap-6 items-center">
                  <Link
                    href={`/artworks/${piece.slug}`}
                    className="group block rounded-[2px] border border-hairline bg-paper p-2 wall-hang-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                  >
                    <ArtImage
                      src={primaryImage.src}
                      alt={primaryImage.alt}
                      w={primaryImage.w}
                      h={primaryImage.h}
                      seed={piece.slug}
                      dimensionsLabel={dimensions}
                    />
                  </Link>

                  <div className="font-sans flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-xl sm:text-2xl font-normal leading-snug text-ink">
                        <Link
                          href={`/artworks/${piece.slug}`}
                          className="!no-underline !text-ink hover:!text-vermilion transition-colors"
                        >
                          {piece.title}
                        </Link>
                      </h3>
                      <p className="mt-1.5 text-sm text-ink-soft leading-relaxed">
                        {piece.medium}
                      </p>

                      <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-soft tabular-nums">
                        <div>
                          <dt className="sr-only">
                            {copy.artworkDetail.fields.dimensions}
                          </dt>
                          <dd>{dimensions}</dd>
                        </div>
                        <span aria-hidden="true">·</span>
                        <div>
                          <dt className="sr-only">
                            {copy.catalog.availabilityLabel}
                          </dt>
                          <dd
                            className={cn(
                              piece.status !== 'available' &&
                                'text-vermilion font-medium'
                            )}
                          >
                            {priceText}
                            {piece.status !== 'available'
                              ? ` · ${copy.common.status[piece.status]}`
                              : ''}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="no-print flex flex-wrap items-center gap-2.5 pt-2 border-t border-hairline/80">
                      <button
                        type="button"
                        onClick={(e) =>
                          onEnquireArtwork(piece, e.currentTarget)
                        }
                        className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-[2px] bg-vermilion text-paper text-sm font-medium tracking-[0.02em] hover:bg-ink transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {copy.common.enquire}
                      </button>

                      <ShortlistButton
                        slug={piece.slug}
                        title={piece.title}
                        variant="detail"
                        className="min-h-[44px] py-2"
                      />

                      <Link
                        href={`/artworks/${piece.slug}`}
                        className="inline-flex items-center gap-1 min-h-[44px] px-2 text-sm font-medium !no-underline !text-ink hover:!text-vermilion transition-colors whitespace-nowrap"
                      >
                        <span>{copy.journal.viewWork}</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </div>
              </aside>
            );
          }

          case 'list': {
            if (block.ordered) {
              return (
                <ol key={key} className="space-y-3 pl-1">
                  {block.items.map((item, itemIdx) => (
                    <li
                      key={`${key}-ol-${itemIdx}`}
                      className="flex items-baseline gap-3.5"
                    >
                      <span className="font-sans text-xs font-medium tracking-[0.1em] text-vermilion tabular-nums shrink-0">
                        {String(itemIdx + 1).padStart(2, '0')}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              );
            }
            return (
              <ul key={key} className="space-y-3 pl-1">
                {block.items.map((item, itemIdx) => (
                  <li
                    key={`${key}-ul-${itemIdx}`}
                    className="flex items-start gap-3.5"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-[0.72em] h-[5px] w-[5px] shrink-0 rotate-45 bg-ochre"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            );
          }

          case 'divider': {
            return (
              <div key={key} className="py-5">
                <PataBorder
                  variant="divider"
                  className="max-w-[260px] mx-auto"
                />
              </div>
            );
          }

          case 'markdown': {
            return (
              <div key={key}>
                {renderMarkdownBlock(block.content, key)}
              </div>
            );
          }
        }
      })}
    </div>
  );
}
