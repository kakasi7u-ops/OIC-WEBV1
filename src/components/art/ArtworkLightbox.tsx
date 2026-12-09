'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ArtworkImage } from '@/src/data/artworks';
import { copy } from '@/src/config/copy';
import { EASE_GALLERY } from '@/src/lib/motion';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { useScrollControl } from '@/src/components/layout/SmoothScrollProvider';
import { ArtImage } from './ArtImage';
import { cn } from '@/lib/utils';

interface ArtworkLightboxProps {
  open: boolean;
  onClose: () => void;
  title: string;
  dimensionsLabel: string;
  seed: string;
  images: ArtworkImage[];
  activeIndex: number;
  onSelectIndex: (next: number) => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.5;

function clampZoom(z: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(z * 100) / 100));
}

function getTouchDistance(t1: React.Touch, t2: React.Touch): number {
  const dx = t1.clientX - t2.clientX;
  const dy = t1.clientY - t2.clientY;
  return Math.hypot(dx, dy);
}

/**
 * Full-screen zoomable artwork inspector supporting pinch/keyboard zoom,
 * pan drag, arrow-key image stepping, scroll lock, and focus restoration.
 */
export function ArtworkLightbox({
  open,
  onClose,
  title,
  dimensionsLabel,
  seed,
  images,
  activeIndex,
  onSelectIndex,
  returnFocusRef,
}: ArtworkLightboxProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { lockScroll, unlockScroll } = useScrollControl();

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);
  const dragOriginRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(
    null
  );
  const pinchStartRef = useRef<{ distance: number; zoom: number } | null>(null);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const zoomIn = useCallback(() => {
    setZoom((prev) => clampZoom(prev + ZOOM_STEP));
  }, []);

  const zoomOut = useCallback(() => {
    setZoom((prev) => {
      const next = clampZoom(prev - ZOOM_STEP);
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  }, []);

  const goPrev = useCallback(() => {
    if (images.length <= 1) return;
    resetView();
    onSelectIndex((activeIndex - 1 + images.length) % images.length);
  }, [activeIndex, images.length, onSelectIndex, resetView]);

  const goNext = useCallback(() => {
    if (images.length <= 1) return;
    resetView();
    onSelectIndex((activeIndex + 1) % images.length);
  }, [activeIndex, images.length, onSelectIndex, resetView]);

  // Lock scroll on open, restore focus on close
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

  // Keyboard controls & Tab focus trap
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        resetView();
        onClose();
        return;
      }
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomIn();
        return;
      }
      if (e.key === '-') {
        e.preventDefault();
        zoomOut();
        return;
      }
      if (e.key === '0') {
        e.preventDefault();
        resetView();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href]'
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
  }, [open, onClose, zoomIn, zoomOut, resetView, goPrev, goNext]);

  const currentImage = images[activeIndex] ?? images[0];
  if (!currentImage) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1 || e.pointerType === 'touch') return;
    setDragging(true);
    dragOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragOriginRef.current) return;
    const dx = e.clientX - dragOriginRef.current.x;
    const dy = e.clientY - dragOriginRef.current.y;
    setPan({
      x: Math.max(-420, Math.min(420, dragOriginRef.current.panX + dx)),
      y: Math.max(-420, Math.min(420, dragOriginRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragOriginRef.current = null;
  };

  // Pinch-to-zoom on touch devices
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      pinchStartRef.current = {
        distance: getTouchDistance(e.touches[0], e.touches[1]),
        zoom,
      };
    } else if (e.touches.length === 1 && zoom > 1) {
      dragOriginRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        panX: pan.x,
        panY: pan.y,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const dist = getTouchDistance(e.touches[0], e.touches[1]);
      const scaleRatio = dist / Math.max(1, pinchStartRef.current.distance);
      const nextZoom = clampZoom(pinchStartRef.current.zoom * scaleRatio);
      setZoom(nextZoom);
      if (nextZoom <= 1) setPan({ x: 0, y: 0 });
    } else if (e.touches.length === 1 && zoom > 1 && dragOriginRef.current) {
      const dx = e.touches[0].clientX - dragOriginRef.current.x;
      const dy = e.touches[0].clientY - dragOriginRef.current.y;
      setPan({
        x: Math.max(-320, Math.min(320, dragOriginRef.current.panX + dx)),
        y: Math.max(-320, Math.min(320, dragOriginRef.current.panY + dy)),
      });
    }
  };

  const handleTouchEnd = () => {
    pinchStartRef.current = null;
    dragOriginRef.current = null;
  };

  const handleDoubleClick = () => {
    if (zoom > 1) {
      resetView();
    } else {
      setZoom(2);
    }
  };

  const handleClose = () => {
    resetView();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={copy.lightbox.dialogAriaLabel(title)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE_GALLERY }}
          className="fixed inset-0 z-[60] flex h-svh flex-col bg-paper pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
        >
          {/* Top toolbar */}
          <div className="flex items-center justify-between gap-4 border-b border-hairline px-4 sm:px-8 py-3">
            <div className="min-w-0">
              <p className="font-serif text-base sm:text-lg text-ink truncate">
                {title}
              </p>
              <p className="text-xs text-ink-soft tabular-nums">
                {dimensionsLabel}
                {images.length > 1
                  ? ` · ${copy.lightbox.imageCounter(activeIndex + 1, images.length)}`
                  : ''}
              </p>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={zoomOut}
                disabled={zoom <= MIN_ZOOM}
                aria-label={copy.lightbox.zoomOutAriaLabel}
                className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-hairline text-ink hover:border-ink disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ZoomOut className="h-4 w-4" aria-hidden="true" />
              </button>

              <span className="hidden sm:inline-block min-w-[46px] text-center text-xs text-ink-soft tabular-nums">
                {Math.round(zoom * 100)}%
              </span>

              <button
                type="button"
                onClick={zoomIn}
                disabled={zoom >= MAX_ZOOM}
                aria-label={copy.lightbox.zoomInAriaLabel}
                className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-hairline text-ink hover:border-ink disabled:opacity-40 transition-colors cursor-pointer"
              >
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
              </button>

              {zoom > 1 && (
                <button
                  type="button"
                  onClick={resetView}
                  aria-label={copy.lightbox.resetZoomAriaLabel}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-hairline text-ink hover:border-ink transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleClose}
                aria-label={copy.lightbox.closeAriaLabel}
                className="ml-2 inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-[2px] border border-hairline text-xs uppercase tracking-[0.14em] text-ink hover:border-vermilion hover:text-vermilion transition-colors cursor-pointer"
              >
                <span>{copy.common.close}</span>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Interactive zoomable viewport */}
          <div
            onDoubleClick={handleDoubleClick}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className={cn(
              'relative flex-1 overflow-hidden flex items-center justify-center p-6 sm:p-12 touch-none select-none',
              zoom > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
            )}
          >
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={copy.lightbox.prevImageAriaLabel}
                  className="absolute left-3 sm:left-6 z-20 inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-hairline bg-paper/90 text-ink hover:border-vermilion hover:text-vermilion transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={copy.lightbox.nextImageAriaLabel}
                  className="absolute right-3 sm:right-6 z-20 inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-hairline bg-paper/90 text-ink hover:border-vermilion hover:text-vermilion transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}

            <motion.div
              animate={{ scale: zoom, x: pan.x, y: pan.y }}
              transition={
                dragging || prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.28, ease: EASE_GALLERY }
              }
              className="w-full max-w-[780px] border border-hairline bg-paper p-2 sm:p-3"
            >
              <ArtImage
                src={currentImage.src}
                alt={currentImage.alt}
                w={currentImage.w}
                h={currentImage.h}
                seed={`${seed}-${activeIndex}`}
                dimensionsLabel={dimensionsLabel}
                priority
              />
            </motion.div>
          </div>

          {/* Quiet hint footer */}
          <div className="border-t border-hairline px-4 sm:px-8 py-2.5 flex items-center justify-between text-xs text-ink-soft">
            <span>{copy.lightbox.hint}</span>
            <span className="tabular-nums">{Math.round(zoom * 100)}%</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
