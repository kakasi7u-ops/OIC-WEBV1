'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { copy } from '@/src/config/copy';
import type { EnquiryType } from '@/src/lib/enquiry';
import { EASE_GALLERY } from '@/src/lib/motion';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { useScrollControl } from '@/src/components/layout/SmoothScrollProvider';
import { EnquiryForm } from './EnquiryForm';

interface EnquireSheetProps {
  open: boolean;
  onClose: () => void;
  artworkTitle?: string;
  artworkDimensions?: string;
  artworkSlugs?: string[];
  defaultEnquiryType?: EnquiryType;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

/**
 * Slide-over gallery enquiry drawer with scroll lock, Escape handling,
 * keyboard focus trap, and focus restoration to the invoking control.
 */
export function EnquireSheet({
  open,
  onClose,
  artworkTitle = '',
  artworkDimensions,
  artworkSlugs,
  defaultEnquiryType = 'Buy an artwork',
  returnFocusRef,
}: EnquireSheetProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { lockScroll, unlockScroll } = useScrollControl();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  // Lock Lenis + body scroll while open, restore focus on close
  useEffect(() => {
    if (open) {
      lockScroll();
      wasOpenRef.current = true;
      const timer = window.setTimeout(() => {
        closeBtnRef.current?.focus();
      }, 40);
      return () => {
        window.clearTimeout(timer);
        unlockScroll();
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef?.current?.focus();
    }
    return undefined;
  }, [open, lockScroll, unlockScroll, returnFocusRef]);

  // Escape & Tab focus trap
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex justify-end">
          {/* Backdrop */}
          <motion.div
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_GALLERY }}
            className="fixed inset-0 bg-ink/45"
          />

          {/* Slide-over panel */}
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="enquire-sheet-heading"
            initial={
              prefersReducedMotion ? { opacity: 0 } : { x: '100%' }
            }
            animate={prefersReducedMotion ? { opacity: 1 } : { x: '0%' }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.45, ease: EASE_GALLERY }}
            className="relative z-10 flex h-svh w-full max-w-lg flex-col bg-paper border-l border-hairline overflow-y-auto pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-hairline bg-paper px-6 py-5 sm:px-8">
              <div>
                <p className="gallery-label text-ink-soft">
                  {copy.enquirySheet.eyebrow}
                </p>
                <h2
                  id="enquire-sheet-heading"
                  className="mt-1 font-serif text-2xl font-light text-ink"
                >
                  {artworkTitle ? artworkTitle : copy.enquirySheet.fallbackHeading}
                </h2>
                {artworkDimensions && (
                  <p className="mt-0.5 text-xs text-ink-soft tabular-nums">
                    {artworkDimensions}
                  </p>
                )}
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label={copy.enquirySheet.closeAriaLabel}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-xs uppercase tracking-[0.14em] text-ink-soft hover:text-vermilion transition-colors cursor-pointer shrink-0"
              >
                <span>{copy.common.close}</span>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 px-6 py-6 sm:px-8 sm:py-7">
              <EnquiryForm
                key={`${defaultEnquiryType}-${artworkTitle}-${(artworkSlugs ?? []).join(',')}`}
                defaultEnquiryType={defaultEnquiryType}
                defaultArtwork={artworkTitle}
                artworkSlugs={artworkSlugs}
                compact
              />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
