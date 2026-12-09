'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

interface CapsuleReadingProgressProps {
  active: boolean;
  prefersReducedMotion: boolean;
}

/**
 * Traces the floating capsule's inner hairline (inset 3px) with a vermilion
 * SVG rect driven directly by useScroll().scrollYProgress on /journal/[slug].
 * Zero React re-renders during scroll. Falls back to a crisp 2px top vermilion
 * progress line if SVG measurement is unavailable or reduced-motion is set.
 */
export function CapsuleReadingProgress({
  active,
  prefersReducedMotion,
}: CapsuleReadingProgressProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);
  const { scrollYProgress } = useScroll();
  const strokeOpacity = useTransform(scrollYProgress, [0, 0.008], [0, 1]);

  useEffect(() => {
    if (!active || !containerRef.current) return;
    const node = containerRef.current;

    const measure = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBox({
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [active]);

  if (!active) return null;

  if (prefersReducedMotion) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px] bg-transparent no-print"
      >
        <motion.div
          style={{ scaleX: scrollYProgress, transformOrigin: '0% 50%' }}
          className="h-full w-full bg-vermilion"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-[3px] z-20 rounded-full overflow-visible no-print"
    >
      {box && (
        <svg
          width={box.width}
          height={box.height}
          viewBox={`0 0 ${box.width} ${box.height}`}
          fill="none"
          className="block h-full w-full overflow-visible"
        >
          <motion.rect
            x={0.75}
            y={0.75}
            width={Math.max(1, box.width - 1.5)}
            height={Math.max(1, box.height - 1.5)}
            rx={Math.max(1, (box.height - 1.5) / 2)}
            ry={Math.max(1, (box.height - 1.5) / 2)}
            stroke="var(--color-vermilion)"
            strokeWidth={1.5}
            strokeLinecap="butt"
            style={{ pathLength: scrollYProgress, opacity: strokeOpacity }}
          />
        </svg>
      )}
    </div>
  );
}
