'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArtImage } from '@/src/components/art/ArtImage';
import { PataBorder } from '@/src/components/art/PataBorder';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';

export interface CraftPanel {
  index: string;
  stage: string;
  title: string;
  description: string;
  note: string;
  imageAlt: string;
  seed: string;
}

const CRAFT_PANELS: CraftPanel[] = [
  {
    index: '01',
    stage: 'Stage I · The ground',
    title: 'Prepare the cloth',
    description:
      'Cloth is layered with a paste made of tamarind-seed gum and chalk, then dried and polished until the surface becomes smooth, firm and ready for fine brushwork.',
    note: 'A prepared pata holds pigment cleanly without bleeding into the weave.',
    imageAlt: 'Prepared Patachitra cloth ground layered with tamarind-seed gum and chalk',
    seed: 'patachitra-stage-01-cloth',
  },
  {
    index: '02',
    stage: 'Stage II · Natural pigments',
    title: 'Make the colours',
    description:
      'Colours come from natural and mineral sources bound with natural gum: conch-shell white, hingula red, harital yellow, lamp-soot black, plant greens and indigo.',
    note: 'Each pigment carries the calm matte depth characteristic of traditional Odisha painting.',
    imageAlt: 'Natural and mineral Patachitra pigments prepared with natural gum',
    seed: 'patachitra-stage-02-pigments',
  },
  {
    index: '03',
    stage: 'Stage III · Line and border',
    title: 'Paint',
    description:
      'Working with fine brushes, the painter builds figures, sacred iconography and dense fields of colour, then encloses the entire scroll within intricate decorative borders.',
    note: 'The decorative border is a defining structural feature of every Patachitra.',
    imageAlt: 'Fine brushwork and decorative borders painted onto prepared Patachitra cloth',
    seed: 'patachitra-stage-03-paint',
  },
  {
    index: '04',
    stage: 'Stage IV · Surface protection',
    title: 'Finish',
    description:
      'Once the brushwork and borders are complete, selected paintings are finished with a fine coat of lacquer that protects the surface and lends a quiet sheen.',
    note: 'Some works are left matte to preserve the chalky hand of the natural ground.',
    imageAlt: 'Finished Patachitra cloth painting with subtle lacquer sheen',
    seed: 'patachitra-stage-04-finish',
  },
];

function CraftPanelBody({ panel }: { panel: CraftPanel }) {
  return (
    <div className="gallery-container">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
        <div className="lg:col-span-6">
          <PataBorder variant="frame">
            <ArtImage
              src={null}
              alt={panel.imageAlt}
              w={1200}
              h={800}
              seed={panel.seed}
              dimensionsLabel={`Stage ${panel.index}`}
            />
          </PataBorder>
        </div>

        <div className="lg:col-span-6 lg:pl-4">
          <div className="flex items-center gap-4">
            <span className="font-serif text-3xl sm:text-4xl font-light text-vermilion tabular-nums leading-none">
              {panel.index}
            </span>
            <span
              aria-hidden="true"
              className="h-px w-8 bg-hairline inline-block"
            />
            <span className="gallery-label text-ink-soft">{panel.stage}</span>
          </div>

          <h3 className="mt-5 font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-light leading-[1.08] tracking-[-0.015em] text-ink">
            {panel.title}
          </h3>

          <p className="mt-5 max-w-[52ch] text-ink leading-[1.68]">
            {panel.description}
          </p>

          <p className="mt-5 pt-5 border-t border-hairline max-w-[48ch] text-sm text-ink-soft leading-relaxed">
            {panel.note}
          </p>
        </div>
      </div>
    </div>
  );
}

function VerticalCraftStack() {
  return (
    <div className="gallery-section bg-paper-deep border-y border-hairline">
      <div className="gallery-container mb-12">
        <p className="gallery-label text-ink-soft">Unrolling the process</p>
        <h2 className="gallery-h2 mt-3 text-ink">How a pata is made</h2>
      </div>

      <ol className="space-y-16 sm:space-y-20">
        {CRAFT_PANELS.map((panel) => (
          <li key={panel.index}>
            <CraftPanelBody panel={panel} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function DesktopHorizontalUnroll() {
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Single scroll progress driving horizontal track (transform translateX only)
  // Wrapper height = 4 panels × 100vh = 400vh
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end end'],
  });

  const x = useTransform(scrollYProgress, [0, 1], ['0%', '-75%']);

  return (
    <div
      ref={wrapperRef}
      className="relative h-[400vh] bg-paper-deep border-y border-hairline"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between pt-24 pb-10">
        {/* Top strip inside pinned viewport */}
        <div className="gallery-container flex items-end justify-between gap-6">
          <div>
            <p className="gallery-label text-ink-soft">Unrolling the process</p>
            <h2 className="mt-2 font-serif text-3xl font-light text-ink leading-tight">
              How a pata is made
            </h2>
          </div>
          <p className="gallery-label text-ink-soft tabular-nums">
            Scroll to unroll · 01 — 04
          </p>
        </div>

        {/* Horizontal unroll track */}
        <div className="flex-1 flex flex-col justify-center overflow-hidden">
          <motion.div
            style={{ x }}
            className="flex w-[400%] shrink-0 items-center will-change-transform"
          >
            {CRAFT_PANELS.map((panel) => (
              <div
                key={panel.index}
                className="w-1/4 shrink-0 py-4"
                aria-label={`${panel.index} ${panel.title}`}
              >
                <CraftPanelBody panel={panel} />
              </div>
            ))}
          </motion.div>
        </div>

        {/* Quiet progress hairline */}
        <div className="gallery-container">
          <div className="flex items-center justify-between gap-6 mb-2.5">
            {CRAFT_PANELS.map((panel) => (
              <div
                key={panel.index}
                className="flex items-center gap-2 text-xs text-ink-soft"
              >
                <span className="tabular-nums font-medium">{panel.index}</span>
                <span className="hidden xl:inline">{panel.title}</span>
              </div>
            ))}
          </div>
          <div className="relative h-px w-full bg-hairline overflow-hidden">
            <motion.div
              style={{ scaleX: scrollYProgress }}
              className="absolute inset-0 origin-left bg-vermilion will-change-transform"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PatachitraScrollUnroll() {
  const prefersReducedMotion = usePrefersReducedMotion();

  if (prefersReducedMotion) {
    return (
      <section aria-label="How a Patachitra is made">
        <VerticalCraftStack />
      </section>
    );
  }

  return (
    <section aria-label="How a Patachitra is made">
      {/* Mobile & tablet fallback: plain vertical stack */}
      <div className="lg:hidden">
        <VerticalCraftStack />
      </div>

      {/* Desktop >= 1024px: pinned horizontal scroll unroll */}
      <div className="hidden lg:block">
        <DesktopHorizontalUnroll />
      </div>
    </section>
  );
}
