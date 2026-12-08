'use client';

import { useCallback, useRef, useState, type ReactNode } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { EASE_GALLERY } from '@/src/lib/motion';
import { useFinePointer } from '@/src/lib/useFinePointer';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { cn } from '@/lib/utils';

export type CursorStateLabel = 'View' | 'Drag' | 'Enquire';

interface CursorZoneProps {
  label: CursorStateLabel;
  children: ReactNode;
  className?: string;
  tone?: 'ink' | 'paper';
  disabled?: boolean;
}

/**
 * Fine-pointer-only desktop cursor badge (View / Drag / Enquire).
 * Uses transform & opacity only; inactive on touch devices and prefers-reduced-motion.
 */
export function CursorZone({
  label,
  children,
  className,
  tone = 'ink',
  disabled = false,
}: CursorZoneProps) {
  const finePointer = useFinePointer();
  const prefersReducedMotion = usePrefersReducedMotion();
  const [hovered, setHovered] = useState(false);
  const zoneRef = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 320, damping: 28, mass: 0.4 });
  const smoothY = useSpring(rawY, { stiffness: 320, damping: 28, mass: 0.4 });

  const enabled = finePointer && !prefersReducedMotion && !disabled;

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enabled || !zoneRef.current) return;
      const rect = zoneRef.current.getBoundingClientRect();
      rawX.set(e.clientX - rect.left);
      rawY.set(e.clientY - rect.top);
    },
    [enabled, rawX, rawY]
  );

  return (
    <div
      ref={zoneRef}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onPointerMove={handlePointerMove}
      className={cn('relative', className)}
    >
      {children}

      {enabled && (
        <motion.span
          aria-hidden="true"
          style={{ x: smoothX, y: smoothY }}
          initial={false}
          animate={{
            opacity: hovered ? 1 : 0,
            scale: hovered ? 1 : 0.9,
          }}
          transition={{ duration: 0.2, ease: EASE_GALLERY }}
          className={cn(
            'pointer-events-none absolute top-0 left-0 z-20 -translate-x-1/2 -translate-y-1/2 rounded-[2px] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] whitespace-nowrap will-change-transform',
            tone === 'paper'
              ? 'bg-paper text-ink border border-hairline'
              : 'bg-ink text-paper'
          )}
        >
          {label}
        </motion.span>
      )}
    </div>
  );
}
