'use client';

import Link from 'next/link';

interface JournalErrorProps {
  reset: () => void;
}

export default function JournalError({ reset }: JournalErrorProps) {
  return (
    <section className="pt-28 sm:pt-36 pb-20 sm:pb-28 bg-paper">
      <div className="gallery-container">
        <div className="max-w-[54ch] rounded-[2px] border border-hairline bg-paper-deep/50 p-8 sm:p-10 space-y-5">
          <p className="gallery-label text-vermilion">Journal unavailable</p>
          <h1 className="gallery-h2 text-ink">
            This story could not be opened right now
          </h1>
          <p className="text-sm text-ink-soft leading-relaxed">
            An unexpected display error occurred while loading the journal. You
            can try again or return to the gallery archive.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-[2px] bg-vermilion text-paper text-sm font-medium hover:bg-ink transition-colors cursor-pointer"
            >
              Try again
            </button>
            <Link
              href="/artworks"
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-[2px] border border-hairline bg-paper text-sm text-ink hover:border-ink transition-colors"
            >
              Browse artworks
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
