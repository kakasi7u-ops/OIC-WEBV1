'use client';

import { useEffect } from 'react';
import { PataBorder } from '@/src/components/art/PataBorder';
import { GalleryLinkButton } from '@/src/components/ui/GalleryButton';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Error boundary hook preserved for host telemetry without polluting UI
    void error;
  }, [error]);

  return (
    <section className="min-h-[calc(100svh-88px)] flex items-center pt-32 pb-24">
      <div className="gallery-container">
        <div className="max-w-2xl">
          <p className="gallery-label text-ink-soft">Something went wrong</p>
          <h1 className="gallery-h1 mt-4 text-ink">
            This view could not be opened.
          </h1>
          <p className="mt-6 max-w-[52ch] text-ink-soft">
            An unexpected interruption occurred while preparing this page. You
            can try loading it again or return to the gallery room.
          </p>

          <PataBorder variant="divider" className="my-10 max-w-md" />

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-[2px] bg-vermilion text-paper text-sm font-medium tracking-[0.03em] hover:bg-ink active:translate-y-px transition-colors cursor-pointer"
            >
              Try again
            </button>
            <GalleryLinkButton href="/" variant="ghost">
              Return home
            </GalleryLinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
