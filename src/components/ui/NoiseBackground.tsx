'use client';

import { useRef, type ReactNode } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { cn } from '@/lib/utils';

export interface NoiseBackgroundProps {
  children?: ReactNode;
  className?: string;
  containerClassName?: string;
  /** Three mineral-pigment RGB strings powering the luminous grainy halo. */
  gradientColors?: [string, string, string];
  /** Opacity of the fine film-grain noise texture (0–1). */
  noiseIntensity?: number;
  /** Orbital speed multiplier for the ambient gradient drift. */
  speed?: number;
  /** Toggle ambient gradient drift (automatically disabled under prefers-reduced-motion). */
  animating?: boolean;
}

const NOISE_SVG_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='128' viewBox='0 0 128 128'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='1.65' intercept='-0.32'/%3E%3CfeFuncG type='linear' slope='1.65' intercept='-0.32'/%3E%3CfeFuncB type='linear' slope='1.65' intercept='-0.32'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

/**
 * Tactile noise-textured luminous halo wrapper adapted to Gallery OIC's
 * Patachitra mineral-pigment palette (Hingula vermilion, Harital ochre, mineral indigo).
 * Uses GPU-composited transforms and respects `prefers-reduced-motion`.
 */
export function NoiseBackground({
  children,
  className,
  containerClassName,
  gradientColors = [
    'rgb(197, 138, 43)',
    'rgb(168, 65, 42)',
    'rgb(47, 58, 85)',
  ],
  noiseIntensity = 0.52,
  speed = 0.14,
  animating = true,
}: NoiseBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 90, damping: 28 });
  const springY = useSpring(y, { stiffness: 90, damping: 28 });

  const topGradientTransform = useMotionTemplate`translate3d(${springX}px, ${springY}px, 0)`;

  const inverseX = useTransform(springX, (v) => -v * 0.85);
  const inverseY = useTransform(springY, (v) => -v * 0.85);
  const bottomGradientTransform = useMotionTemplate`translate3d(${inverseX}px, ${inverseY}px, 0)`;

  const accentX = useTransform(springX, (v) => v * 0.65);
  const accentY = useTransform(springY, (v) => -v * 0.5);
  const accentGradientTransform = useMotionTemplate`translate3d(${accentX}px, ${accentY}px, 0)`;

  const shouldAnimate = animating && !prefersReducedMotion;

  useAnimationFrame((time) => {
    if (!shouldAnimate || !containerRef.current) return;
    const width = containerRef.current.offsetWidth || 200;
    const height = containerRef.current.offsetHeight || 56;
    const t = (time / 1000) * speed;

    const orbitX = Math.sin(t * 2.1) * (width * 0.24);
    const orbitY = Math.cos(t * 1.6) * (height * 0.32);

    x.set(orbitX);
    y.set(orbitY);
  });

  const [primaryColor, secondaryColor, tertiaryColor] = gradientColors;

  return (
    <div
      ref={containerRef}
      className={cn(
        'group/noise relative overflow-hidden rounded-full bg-[#241A12] p-[7px]',
        'shadow-[0px_10px_24px_-12px_rgba(36,26,18,0.52),0px_1px_2px_rgba(36,26,18,0.22),0px_0px_0px_1px_rgba(36,26,18,0.16)]',
        containerClassName
      )}
    >
      {/* Static mineral-pigment base sweep so t=0 & reduced-motion stay rich */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: [
            `radial-gradient(64% 135% at 88% 46%, ${primaryColor} 0%, transparent 72%)`,
            `radial-gradient(58% 125% at 62% 88%, ${secondaryColor} 0%, transparent 74%)`,
            `radial-gradient(64% 135% at 30% 14%, ${tertiaryColor} 0%, transparent 74%)`,
          ].join(', '),
          opacity: 0.92,
        }}
      />

      {/* Ambient drifting pigment layers (pure compositor transform) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 will-change-transform"
        style={{
          transform: topGradientTransform,
          backgroundImage: `radial-gradient(circle at 76% 46%, ${primaryColor} 0%, transparent 56%)`,
          opacity: 0.85,
        }}
      />

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 will-change-transform"
        style={{
          transform: bottomGradientTransform,
          backgroundImage: `radial-gradient(circle at 28% 34%, ${tertiaryColor} 0%, transparent 58%)`,
          opacity: 0.88,
        }}
      />

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 will-change-transform"
        style={{
          transform: accentGradientTransform,
          backgroundImage: `radial-gradient(circle at 56% 82%, ${secondaryColor} 0%, transparent 54%)`,
          opacity: 0.78,
        }}
      />

      {/* Tactile fine film-grain noise overlay across the bezel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-overlay"
        style={{
          backgroundImage: NOISE_SVG_DATA_URI,
          backgroundSize: '96px 96px',
          opacity: noiseIntensity,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-soft-light"
        style={{
          backgroundImage: NOISE_SVG_DATA_URI,
          backgroundSize: '72px 72px',
          opacity: Math.min(1, noiseIntensity * 0.85),
        }}
      />

      {/* Foreground button slot */}
      <div className={cn('relative z-10', className)}>{children}</div>
    </div>
  );
}
