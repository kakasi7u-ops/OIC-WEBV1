'use client';

import { useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { siteConfig } from '@/src/config/site';
import { usePrefersReducedMotion } from '@/src/lib/usePrefersReducedMotion';
import { PataBorder } from '@/src/components/art/PataBorder';

const STATEMENT_TEXT = `Patachitra is painted on prepared cloth with natural colours and a steady brush: Jagannath, Krishna and the epics, told in bold line and colour. At ${siteConfig.name} we bring these paintings to you the way they are meant to be seen, up close, with their story.`;

const WORDS = STATEMENT_TEXT.split(' ');

function RevealWord({
  word,
  index,
  total,
  progress,
  reduced,
}: {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const start = (index / total) * 0.72;
  const end = Math.min(1, start + 0.18);
  const animatedOpacity = useTransform(progress, [start, end], [0.22, 1]);

  return (
    <motion.span
      style={{ opacity: reduced ? 1 : animatedOpacity }}
      className="inline-block mr-[0.26em]"
    >
      {word}
    </motion.span>
  );
}

export function StatementSection() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 85%', 'end 52%'],
  });

  return (
    <section
      aria-label="Gallery statement"
      className="gallery-section bg-paper-deep/55 border-y border-hairline"
    >
      <div className="gallery-container">
        <PataBorder variant="divider" className="mb-12 lg:mb-16" />

        <div ref={containerRef} className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-10 lg:col-start-2">
            <blockquote className="gallery-display-statement text-ink">
              {WORDS.map((word, idx) => (
                <RevealWord
                  key={`${word}-${idx}`}
                  word={word}
                  index={idx}
                  total={WORDS.length}
                  progress={scrollYProgress}
                  reduced={prefersReducedMotion}
                />
              ))}
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
