import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { copy } from '@/src/config/copy';

const CRAFT_STEPS = [
  {
    index: '01',
    title: 'Prepare the cloth',
    detail:
      'Cloth is layered with a paste of tamarind-seed gum and chalk, then dried and polished to a smooth ground.',
  },
  {
    index: '02',
    title: 'Make the colours',
    detail:
      'Natural and mineral pigments — conch-shell white, hingula red, harital yellow, lamp-soot black, plant greens and indigo — are bound with natural gum.',
  },
  {
    index: '03',
    title: 'Paint',
    detail:
      'Fine brushes build the narrative figures, bold outlines and the decorative borders that define every pata.',
  },
  {
    index: '04',
    title: 'Finish',
    detail:
      'Selected works are finished with a fine coat of lacquer for quiet sheen and lasting protection.',
  },
] as const;

export function CraftProcessSection() {
  return (
    <section
      aria-labelledby="craft-process-heading"
      className="gallery-section bg-paper-deep border-y border-hairline"
    >
      <div className="gallery-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12 lg:mb-16">
          <div>
            <p className="gallery-label text-ink-soft">
              {copy.sections.craftProcess.eyebrow}
            </p>
            <h2 id="craft-process-heading" className="gallery-h2 mt-3 text-ink">
              From cloth to colour
            </h2>
          </div>

          <Link
            href="/patachitra"
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-ink border-b border-hairline hover:border-vermilion hover:text-vermilion transition-colors self-start sm:self-auto whitespace-nowrap shrink-0"
          >
            {copy.sections.craftProcess.cta}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
          {CRAFT_STEPS.map((step) => (
            <li
              key={step.index}
              className="border-t border-hairline pt-6 flex flex-col"
            >
              <span className="text-xs font-medium tracking-[0.14em] text-ink-soft tabular-nums">
                {step.index}
              </span>
              <h3 className="mt-4 font-serif text-2xl font-normal text-ink">
                {step.title}
              </h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-ink-soft">
                {step.detail}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
