'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Trash2, X } from 'lucide-react';
import { copy } from '@/src/config/copy';
import { siteConfig } from '@/src/config/site';
import { buildWhatsAppUrl, formatDimensionsCm } from '@/src/lib/gallery';
import { EASE_GALLERY } from '@/src/lib/motion';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { useScrollControl } from '@/src/components/layout/SmoothScrollProvider';
import { ArtImage } from '@/src/components/art/ArtImage';
import { useShortlist } from './ShortlistProvider';

const EnquireSheet = dynamic(
  () => import('@/src/components/ui/EnquireSheet').then((m) => m.EnquireSheet),
  { ssr: false }
);

/**
 * Shortlist drawer: right slide-over on desktop (md+), bottom sheet on mobile (<768px).
 * Opens the existing EnquireSheet prefilled with all saved pieces & passes selected
 * artwork slugs through submitEnquiry().
 */
export function ShortlistSheet() {
  const { savedArtworks, slugs, count, sheetOpen, closeSheet, remove, clear } =
    useShortlist();
  const prefersReducedMotion = usePrefersReducedMotion();
  const { lockScroll, unlockScroll } = useScrollControl();

  const [enquireOpen, setEnquireOpen] = useState(false);
  const [enquireMounted, setEnquireMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Lock page scroll while open
  useEffect(() => {
    if (!sheetOpen) return;
    lockScroll();
    const timer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 40);
    return () => {
      window.clearTimeout(timer);
      unlockScroll();
    };
  }, [sheetOpen, lockScroll, unlockScroll]);

  // Escape & focus trap
  useEffect(() => {
    if (!sheetOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSheet();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sheetOpen, closeSheet]);

  const prefilledTitles = savedArtworks.map((a) => a.title).join(', ');
  const whatsappLines = savedArtworks
    .map((a) => `- ${a.title} (${formatDimensionsCm(a.dimensionsCm)})`)
    .join('\n');
  const whatsappMessage =
    count > 0 ? copy.shortlist.whatsappMessage(siteConfig.name, whatsappLines) : '';
  const whatsappHref =
    count > 0 ? buildWhatsAppUrl(siteConfig.whatsapp, whatsappMessage) : null;

  const handleEnquireAll = () => {
    closeSheet();
    setEnquireMounted(true);
    setEnquireOpen(true);
  };

  return (
    <>
      <AnimatePresence>
        {sheetOpen && (
          <div className="fixed inset-0 z-[60] flex items-end md:items-stretch md:justify-end">
            {/* Dimmed backdrop (no blur on mobile for smoothness) */}
            <motion.div
              aria-hidden="true"
              onClick={closeSheet}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.28, ease: EASE_GALLERY }
              }
              className="fixed inset-0 bg-ink/45"
            />

            {/* Mobile bottom sheet (<768px) / Desktop right drawer (md+) */}
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="shortlist-sheet-heading"
              initial={
                prefersReducedMotion ? { opacity: 0 } : { y: 32, opacity: 0 }
              }
              animate={
                prefersReducedMotion ? { opacity: 1 } : { y: 0, opacity: 1 }
              }
              exit={
                prefersReducedMotion ? { opacity: 0 } : { y: 24, opacity: 0 }
              }
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.36, ease: EASE_GALLERY }
              }
              className="relative z-10 flex max-h-[85svh] md:max-h-none md:h-svh w-full md:max-w-md flex-col bg-paper border-t md:border-t-0 md:border-l border-hairline rounded-t-[2px] md:rounded-none pb-[env(safe-area-inset-bottom)]"
            >
              {/* Header */}
              <div className="shrink-0 flex items-center justify-between gap-4 border-b border-hairline px-6 py-5">
                <div>
                  <p className="gallery-label text-ink-soft">
                    {copy.shortlist.eyebrow}
                  </p>
                  <h2
                    id="shortlist-sheet-heading"
                    className="mt-1 font-serif text-2xl font-light text-ink tabular-nums"
                  >
                    {count === 0
                      ? copy.shortlist.emptyHeading
                      : copy.shortlist.countHeading(count)}
                  </h2>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeSheet}
                  aria-label={copy.shortlist.closeAriaLabel}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-xs uppercase tracking-[0.14em] text-ink-soft hover:text-vermilion transition-colors cursor-pointer"
                >
                  <span>{copy.common.close}</span>
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Saved items list */}
              <div className="flex-1 overflow-y-auto px-6 py-5">
                {count === 0 ? (
                  <div className="py-10 text-center space-y-4">
                    <p className="text-sm text-ink-soft max-w-[30ch] mx-auto leading-relaxed">
                      {copy.shortlist.emptyBody}
                    </p>
                    <Link
                      href="/artworks"
                      onClick={closeSheet}
                      className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-[2px] border border-hairline text-sm font-medium text-ink hover:border-vermilion hover:text-vermilion transition-colors"
                    >
                      {copy.common.browseArtworks}
                    </Link>
                  </div>
                ) : (
                  <ul className="divide-y divide-hairline">
                    {savedArtworks.map((piece) => {
                      const img = piece.images[0];
                      const dims = formatDimensionsCm(piece.dimensionsCm);
                      return (
                        <li
                          key={piece.slug}
                          className="py-4 first:pt-0 flex items-start gap-4"
                        >
                          <Link
                            href={`/artworks/${piece.slug}`}
                            onClick={closeSheet}
                            className="w-20 shrink-0 border border-hairline p-1 bg-paper-deep rounded-[2px]"
                          >
                            <ArtImage
                              src={img.src}
                              alt={img.alt}
                              w={img.w}
                              h={img.h}
                              seed={piece.slug}
                              compact
                            />
                          </Link>

                          <div className="min-w-0 flex-1">
                            <Link
                              href={`/artworks/${piece.slug}`}
                              onClick={closeSheet}
                              className="font-serif text-lg font-normal text-ink hover:text-vermilion transition-colors leading-snug block"
                            >
                              {piece.title}
                            </Link>
                            <p className="mt-1 text-xs text-ink-soft tabular-nums">
                              {dims}
                            </p>
                            <p className="mt-0.5 text-xs text-ink-soft">
                              {piece.medium}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => remove(piece.slug)}
                            aria-label={copy.shortlist.removeAriaLabel(piece.title)}
                            className="inline-flex items-center justify-center h-[44px] w-[44px] shrink-0 text-ink-soft hover:text-vermilion transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Footer actions */}
              {count > 0 && (
                <div className="shrink-0 border-t border-hairline px-6 py-5 space-y-3 bg-paper">
                  <button
                    type="button"
                    onClick={handleEnquireAll}
                    className="w-full inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-[2px] bg-vermilion text-paper text-sm font-medium tracking-[0.03em] hover:bg-ink active:translate-y-px transition-[background-color,transform] duration-200 cursor-pointer"
                  >
                    {count === 1
                      ? copy.shortlist.enquireSingle
                      : copy.shortlist.enquireMultiple(count)}
                  </button>

                  {whatsappHref && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[2px] border border-hairline bg-paper text-sm font-medium text-ink hover:border-ink transition-colors"
                    >
                      <span>{copy.shortlist.shareWhatsapp}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}

                  <div className="flex justify-center pt-1">
                    <button
                      type="button"
                      onClick={clear}
                      className="min-h-[36px] px-3 text-xs text-ink-soft hover:text-vermilion underline underline-offset-4 transition-colors cursor-pointer"
                    >
                      {copy.shortlist.clearShortlist}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Lazily mount EnquireSheet only after user opens it to keep initial bundle lean */}
      {enquireMounted && (
        <EnquireSheet
          open={enquireOpen}
          onClose={() => setEnquireOpen(false)}
          artworkTitle={prefilledTitles}
          artworkDimensions={
            count > 1 ? copy.shortlist.shortlistedDimensionsLabel(count) : undefined
          }
          artworkSlugs={slugs}
          defaultEnquiryType="Buy an artwork"
        />
      )}
    </>
  );
}
