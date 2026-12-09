'use client';

import Link from 'next/link';
import { copy } from '@/src/config/copy';

interface JournalErrorProps {
  reset: () => void;
}

export default function JournalError({ reset }: JournalErrorProps) {
  return (
    <section className="pt-28 sm:pt-36 pb-20 sm:pb-28 bg-paper">
      <div className="gallery-container">
        <div className="max-w-[54ch] rounded-[2px] border border-hairline bg-paper-deep/50 p-8 sm:p-10 space-y-5">
          <p className="gallery-label text-vermilion">
            {copy.errors.journalEyebrow}
          </p>
          <h1 className="gallery-h2 text-ink">
            {copy.errors.journalHeading}
          </h1>
          <p className="text-sm text-ink-soft leading-relaxed">
            {copy.errors.journalBody}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-[2px] bg-vermilion text-paper text-sm font-medium hover:bg-ink transition-colors cursor-pointer"
            >
              {copy.common.tryAgain}
            </button>
            <Link
              href="/artworks"
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-[2px] border border-hairline bg-paper text-sm text-ink hover:border-ink transition-colors"
            >
              {copy.common.browseArtworks}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
