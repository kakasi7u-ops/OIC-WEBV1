'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw, X } from 'lucide-react';
import type { Artwork } from '@/src/data/artworks';
import { copy } from '@/src/config/copy';
import { formatDimensionsCm } from '@/src/lib/gallery';
import {
  applyCenterSnap,
  computeRoomPlacement,
  ROOM_SCENES,
  WALL_TONES,
  type RoomSceneId,
  type WallToneId,
} from '@/src/lib/roomScale';
import { EASE_GALLERY } from '@/src/lib/motion';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { useScrollControl } from '@/src/components/layout/SmoothScrollProvider';
import { CursorZone } from '@/src/components/ui/CursorLabel';
import { ArtImage } from './ArtImage';
import { cn } from '@/lib/utils';

interface RoomViewerProps {
  open: boolean;
  onClose: () => void;
  artwork: Artwork;
  activeImageIndex: number;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

function RoomFurnitureSvg({
  sceneId,
  widthPct,
  darkWall,
  furnitureWidthCm,
}: {
  sceneId: RoomSceneId;
  widthPct: number;
  darkWall: boolean;
  furnitureWidthCm: number;
}) {
  const strokeMain = darkWall
    ? 'rgba(245, 240, 230, 0.55)'
    : 'var(--color-ink)';
  const fillBody = darkWall
    ? 'rgba(245, 240, 230, 0.14)'
    : 'rgba(21, 19, 17, 0.08)';
  const fillAccent = darkWall
    ? 'rgba(200, 147, 50, 0.25)'
    : 'rgba(200, 147, 50, 0.22)';
  const fillWood = darkWall
    ? 'rgba(245, 240, 230, 0.22)'
    : 'rgba(85, 76, 68, 0.24)';

  return (
    <div
      style={{ width: `${widthPct}%` }}
      className="relative mx-auto flex flex-col items-center pointer-events-none select-none"
    >
      {sceneId === 'sofa' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 200 80"
          className="w-full h-auto block"
          fill="none"
        >
          {/* Backrest */}
          <rect
            x="16"
            y="14"
            width="168"
            height="34"
            rx="3"
            fill={fillBody}
            stroke={strokeMain}
            strokeWidth="1.2"
          />
          {/* Left & right armrests */}
          <rect
            x="4"
            y="26"
            width="18"
            height="38"
            rx="2"
            fill={fillBody}
            stroke={strokeMain}
            strokeWidth="1.2"
          />
          <rect
            x="178"
            y="26"
            width="18"
            height="38"
            rx="2"
            fill={fillBody}
            stroke={strokeMain}
            strokeWidth="1.2"
          />
          {/* Seat cushions (3 bays) */}
          <rect
            x="22"
            y="42"
            width="52"
            height="16"
            rx="1.5"
            fill={fillBody}
            stroke={strokeMain}
            strokeWidth="1.1"
          />
          <rect
            x="74"
            y="42"
            width="52"
            height="16"
            rx="1.5"
            fill={fillBody}
            stroke={strokeMain}
            strokeWidth="1.1"
          />
          <rect
            x="126"
            y="42"
            width="52"
            height="16"
            rx="1.5"
            fill={fillBody}
            stroke={strokeMain}
            strokeWidth="1.1"
          />
          {/* Accent throw pillow */}
          <rect
            x="27"
            y="24"
            width="20"
            height="18"
            rx="2"
            fill={fillAccent}
            stroke={strokeMain}
            strokeWidth="1"
          />
          {/* Plinth & tapered legs */}
          <rect
            x="16"
            y="58"
            width="168"
            height="8"
            fill={fillWood}
            stroke={strokeMain}
            strokeWidth="1"
          />
          <line x1="26" y1="66" x2="23" y2="79" stroke={strokeMain} strokeWidth="2" />
          <line x1="174" y1="66" x2="177" y2="79" stroke={strokeMain} strokeWidth="2" />
        </svg>
      )}

      {sceneId === 'console' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 82"
          className="w-full h-auto block"
          fill="none"
        >
          {/* Ceramic vessel & brass tray on console top */}
          <ellipse
            cx="24"
            cy="24"
            rx="6"
            ry="9"
            fill={fillAccent}
            stroke={strokeMain}
            strokeWidth="1.1"
          />
          <line x1="21" y1="15" x2="27" y2="15" stroke={strokeMain} strokeWidth="1.2" />
          <rect
            x="84"
            y="28"
            width="18"
            height="5"
            rx="1"
            fill={fillBody}
            stroke={strokeMain}
            strokeWidth="1"
          />
          {/* Console top slab */}
          <rect
            x="2"
            y="33"
            width="116"
            height="6"
            rx="1"
            fill={fillWood}
            stroke={strokeMain}
            strokeWidth="1.2"
          />
          {/* Credenza body with 3 recessed panels */}
          <rect
            x="8"
            y="39"
            width="104"
            height="27"
            fill={fillBody}
            stroke={strokeMain}
            strokeWidth="1.2"
          />
          <line x1="43" y1="39" x2="43" y2="66" stroke={strokeMain} strokeWidth="0.9" />
          <line x1="77" y1="39" x2="77" y2="66" stroke={strokeMain} strokeWidth="0.9" />
          {/* Delicate brass pulls */}
          <circle cx="38" cy="52" r="1.4" fill={strokeMain} />
          <circle cx="48" cy="52" r="1.4" fill={strokeMain} />
          <circle cx="82" cy="52" r="1.4" fill={strokeMain} />
          {/* Tapered legs */}
          <line x1="16" y1="66" x2="14" y2="81" stroke={strokeMain} strokeWidth="1.8" />
          <line x1="104" y1="66" x2="106" y2="81" stroke={strokeMain} strokeWidth="1.8" />
        </svg>
      )}

      {sceneId === 'bed' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 160 104"
          className="w-full h-auto block"
          fill="none"
        >
          {/* Upholstered architectural headboard */}
          <rect
            x="8"
            y="8"
            width="144"
            height="50"
            rx="2"
            fill={fillBody}
            stroke={strokeMain}
            strokeWidth="1.2"
          />
          {/* Headboard recessed channel lines */}
          <line x1="16" y1="16" x2="144" y2="16" stroke={strokeMain} strokeWidth="0.75" strokeOpacity="0.45" />
          {/* Pillows */}
          <rect
            x="22"
            y="38"
            width="52"
            height="22"
            rx="3"
            fill={fillAccent}
            stroke={strokeMain}
            strokeWidth="1.1"
          />
          <rect
            x="86"
            y="38"
            width="52"
            height="22"
            rx="3"
            fill={fillAccent}
            stroke={strokeMain}
            strokeWidth="1.1"
          />
          {/* Mattress & linen fold */}
          <rect
            x="4"
            y="58"
            width="152"
            height="24"
            rx="2"
            fill={fillBody}
            stroke={strokeMain}
            strokeWidth="1.2"
          />
          <line x1="4" y1="68" x2="156" y2="68" stroke={strokeMain} strokeWidth="0.9" strokeOpacity="0.6" />
          {/* Wood bed frame base & feet */}
          <rect
            x="6"
            y="82"
            width="148"
            height="10"
            fill={fillWood}
            stroke={strokeMain}
            strokeWidth="1.1"
          />
          <line x1="16" y1="92" x2="16" y2="103" stroke={strokeMain} strokeWidth="2.2" />
          <line x1="144" y1="92" x2="144" y2="103" stroke={strokeMain} strokeWidth="2.2" />
        </svg>
      )}

      {/* Scale reference dimension rule directly under furniture */}
      <div
        className={cn(
          'mt-2 flex w-full items-center gap-2 text-[10px] tracking-[0.12em] uppercase tabular-nums',
          darkWall ? 'text-paper/75' : 'text-ink-soft'
        )}
      >
        <span className="h-px flex-1 bg-current opacity-40" />
        <span>{furnitureWidthCm} cm</span>
        <span className="h-px flex-1 bg-current opacity-40" />
      </div>
    </div>
  );
}

/**
 * Full-screen "See it in a room" viewer.
 * - True proportional scale from artwork.dimensionsCm against 200cm sofa / 120cm console / 160cm bed.
 * - Drag along the wall (pure GPU translate3d) with magnetic snap to centre + keyboard arrows.
 * - 3 brand-palette wall tones; renders mat placeholder at exact proportions when src is null.
 */
export function RoomViewer({
  open,
  onClose,
  artwork,
  activeImageIndex,
  returnFocusRef,
}: RoomViewerProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { lockScroll, unlockScroll } = useScrollControl();

  const [sceneId, setSceneId] = useState<RoomSceneId>('sofa');
  const [wallToneId, setWallToneId] = useState<WallToneId>('plaster');
  const [offsetPct, setOffsetPct] = useState(0);
  const [snappedCenter, setSnappedCenter] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);
  const dragOriginRef = useRef<{ pointerX: number; startOffsetPct: number } | null>(
    null
  );

  const currentImage = artwork.images[activeImageIndex] ?? artwork.images[0];
  const dimensionsText = formatDimensionsCm(artwork.dimensionsCm);
  const placement = useMemo(
    () => computeRoomPlacement(artwork.dimensionsCm, sceneId),
    [artwork.dimensionsCm, sceneId]
  );
  const wallTone = useMemo(
    () => WALL_TONES.find((t) => t.id === wallToneId) ?? WALL_TONES[0],
    [wallToneId]
  );

  const resetCenter = useCallback(() => {
    setOffsetPct(0);
    setSnappedCenter(true);
  }, []);

  const handleSelectScene = useCallback(
    (nextScene: RoomSceneId) => {
      setSceneId(nextScene);
      resetCenter();
    },
    [resetCenter]
  );

  // Scroll lock & focus restoration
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

  // Escape & focus trap
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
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

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOriginRef.current = {
      pointerX: e.clientX,
      startOffsetPct: offsetPct,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const origin = dragOriginRef.current;
    const wallEl = wallRef.current;
    if (!origin || !wallEl) return;

    const wallWidth = wallEl.getBoundingClientRect().width;
    if (wallWidth <= 0) return;

    const deltaPct = ((e.clientX - origin.pointerX) / wallWidth) * 100;
    const result = applyCenterSnap(
      origin.startOffsetPct + deltaPct,
      placement.maxOffsetPct
    );
    setOffsetPct(result.offsetPct);
    setSnappedCenter(result.snapped);
  };

  const handlePointerEnd = () => {
    dragOriginRef.current = null;
    setIsDragging(false);
  };

  const handleArtworkKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = applyCenterSnap(offsetPct - 4, placement.maxOffsetPct);
      setOffsetPct(next.offsetPct);
      setSnappedCenter(next.snapped);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = applyCenterSnap(offsetPct + 4, placement.maxOffsetPct);
      setOffsetPct(next.offsetPct);
      setSnappedCenter(next.snapped);
    } else if (e.key === 'Home' || e.key === '0') {
      e.preventDefault();
      resetCenter();
    }
  };

  // Convert wall-percentage horizontal offset into artwork-relative translateX%
  // (pure GPU transform without modifying left/top during drag!)
  const translateXPct =
    placement.widthPct > 0 ? (offsetPct / placement.widthPct) * 100 : 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="room-viewer-heading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { duration: 0.3, ease: EASE_GALLERY }
          }
          className="fixed inset-0 z-[60] flex flex-col bg-paper text-ink overflow-y-auto pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
        >
          {/* Top header bar */}
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-4 border-b border-hairline px-5 py-4 sm:px-8">
            <div className="min-w-0">
              <p className="gallery-label text-ink-soft">
                {copy.roomViewer.eyebrow}
              </p>
              <h2
                id="room-viewer-heading"
                className="mt-1 font-serif text-xl sm:text-2xl font-light text-ink truncate"
              >
                {artwork.title}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden sm:inline-block gallery-label text-ink-soft tabular-nums">
                {dimensionsText}
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label={copy.roomViewer.closeAriaLabel}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-[2px] border border-hairline bg-paper text-xs uppercase tracking-[0.14em] text-ink hover:border-vermilion hover:text-vermilion transition-colors cursor-pointer"
              >
                <span>{copy.common.close}</span>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Main room stage */}
          <div className="flex-1 flex flex-col items-center justify-center px-4 py-5 sm:px-8 sm:py-6">
            <div className="w-full max-w-[1040px]">
              <CursorZone label={copy.common.drag}>
                <div
                  ref={wallRef}
                  className={cn(
                    'relative w-full aspect-[4/3] sm:aspect-[16/10] overflow-hidden rounded-[2px] border border-hairline transition-colors duration-300 select-none',
                    wallTone.wallClass
                  )}
                >
                  {/* Subtle vertical centre guide visible while dragging or snapped */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      'pointer-events-none absolute inset-y-6 left-1/2 -translate-x-px w-px transition-opacity duration-200',
                      snappedCenter && isDragging
                        ? 'opacity-80 bg-ochre'
                        : isDragging
                          ? 'opacity-30 bg-hairline-strong'
                          : 'opacity-0'
                    )}
                  />

                  {/* Subtle baseboard + floor band */}
                  <div
                    aria-hidden="true"
                    className={cn(
                      'pointer-events-none absolute inset-x-0 bottom-0 h-[10%] border-t',
                      wallTone.darkSurface
                        ? 'bg-ink/25 border-paper/20'
                        : 'bg-ink/[0.04] border-hairline'
                    )}
                  />

                  {/* Draggable artwork scaled strictly from dimensionsCm */}
                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label={copy.roomViewer.sliderAriaLabel(
                      artwork.title,
                      placement.scene.label
                    )}
                    aria-valuemin={Math.round(-placement.maxOffsetPct)}
                    aria-valuemax={Math.round(placement.maxOffsetPct)}
                    aria-valuenow={Math.round(offsetPct)}
                    aria-valuetext={
                      snappedCenter
                        ? copy.roomViewer.centredValueText
                        : copy.roomViewer.offsetValueText(Math.round(offsetPct))
                    }
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerEnd}
                    onPointerCancel={handlePointerEnd}
                    onKeyDown={handleArtworkKeyDown}
                    style={{
                      width: `${placement.widthPct}%`,
                      top: `${placement.centerTopPct}%`,
                      left: '50%',
                      transform: `translate3d(calc(-50% + ${translateXPct}%), -50%, 0)`,
                      touchAction: 'none',
                    }}
                    className={cn(
                      'absolute z-20 p-1 sm:p-1.5 rounded-[2px] bg-paper border border-hairline wall-hang-shadow will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion',
                      isDragging ? 'cursor-grabbing' : 'cursor-grab'
                    )}
                  >
                    <div
                      style={{
                        aspectRatio: `${artwork.dimensionsCm.width} / ${artwork.dimensionsCm.height}`,
                      }}
                      className="w-full overflow-hidden bg-paper-deep"
                    >
                      <ArtImage
                        src={currentImage.src}
                        alt={currentImage.alt}
                        w={artwork.dimensionsCm.width}
                        h={artwork.dimensionsCm.height}
                        seed={`${artwork.slug}-room`}
                        dimensionsLabel={dimensionsText}
                        priority
                      />
                    </div>
                  </div>

                  {/* Reference furniture anchored to floor line */}
                  <div className="absolute inset-x-0 bottom-[6%] z-10 flex justify-center">
                    <RoomFurnitureSvg
                      sceneId={sceneId}
                      widthPct={placement.furnitureWidthPct}
                      darkWall={wallTone.darkSurface}
                      furnitureWidthCm={placement.scene.furnitureWidthCm}
                    />
                  </div>

                  {/* Top-left scale caption + centre snap readout */}
                  <div
                    className={cn(
                      'pointer-events-none absolute top-3 left-3 sm:top-4 sm:left-4 z-10 flex flex-wrap items-center gap-2 text-[11px] tracking-[0.06em] tabular-nums',
                      wallTone.darkSurface ? 'text-paper/85' : 'text-ink-soft'
                    )}
                  >
                    <span
                      className={cn(
                        'px-2.5 py-1 rounded-[2px] border',
                        wallTone.darkSurface
                          ? 'bg-ink/40 border-paper/20 text-paper'
                          : 'bg-paper/90 border-hairline text-ink'
                      )}
                    >
                      {copy.roomViewer.scaleCaption(
                        dimensionsText,
                        placement.scene.furnitureWidthCm,
                        placement.scene.furnitureName
                      )}
                    </span>
                    {snappedCenter && (
                      <span
                        className={cn(
                          'px-2 py-1 rounded-[2px] border text-[10px] uppercase tracking-[0.12em]',
                          wallTone.darkSurface
                            ? 'bg-ink/40 border-ochre/60 text-paper'
                            : 'bg-paper/90 border-ochre text-ink'
                        )}
                      >
                        {copy.roomViewer.centredBadge}
                      </span>
                    )}
                  </div>
                </div>
              </CursorZone>

              {/* Controls strip: 3 room scenes, 3 wall colours, reset centre */}
              <div className="mt-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-hairline pt-4">
                {/* Room scene switcher */}
                <div
                  role="group"
                  aria-label={copy.roomViewer.settingGroupAriaLabel}
                  className="flex flex-wrap items-center gap-2"
                >
                  <span className="gallery-label text-ink-soft mr-2">
                    {copy.roomViewer.settingLabel}
                  </span>
                  {ROOM_SCENES.map((scene) => {
                    const active = scene.id === sceneId;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => handleSelectScene(scene.id)}
                        aria-pressed={active}
                        className={cn(
                          'min-h-[40px] px-3.5 py-1.5 rounded-[2px] border text-xs font-medium transition-colors cursor-pointer',
                          active
                            ? 'border-ink bg-ink text-paper'
                            : 'border-hairline bg-paper text-ink hover:border-ink'
                        )}
                      >
                        {scene.label} ({scene.furnitureWidthCm} cm)
                      </button>
                    );
                  })}
                </div>

                {/* Wall colour switcher + reset */}
                <div className="flex flex-wrap items-center gap-3">
                  <div
                    role="group"
                    aria-label={copy.roomViewer.wallGroupAriaLabel}
                    className="flex items-center gap-2"
                  >
                    <span className="gallery-label text-ink-soft mr-1">
                      {copy.roomViewer.wallLabel}
                    </span>
                    {WALL_TONES.map((tone) => {
                      const active = tone.id === wallToneId;
                      return (
                        <button
                          key={tone.id}
                          type="button"
                          onClick={() => setWallToneId(tone.id)}
                          aria-pressed={active}
                          aria-label={copy.roomViewer.wallOptionAriaLabel(
                            tone.label
                          )}
                          className={cn(
                            'inline-flex items-center gap-2 min-h-[40px] px-3 py-1.5 rounded-[2px] border text-xs transition-colors cursor-pointer',
                            active
                              ? 'border-vermilion text-vermilion bg-paper-deep'
                              : 'border-hairline bg-paper text-ink-soft hover:border-ink hover:text-ink'
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              'h-3.5 w-3.5 rounded-[2px] shrink-0',
                              tone.swatchClass
                            )}
                          />
                          <span className="hidden sm:inline">{tone.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={resetCenter}
                    disabled={snappedCenter}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-[2px] border border-hairline bg-paper text-xs text-ink hover:border-ink disabled:opacity-45 disabled:cursor-default transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copy.roomViewer.centreButton}</span>
                  </button>
                </div>
              </div>

              <p className="mt-3 text-xs text-ink-soft">
                {copy.roomViewer.instructions(dimensionsText)}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
