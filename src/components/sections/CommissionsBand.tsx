'use client';

import { copy } from '@/src/config/copy';
import { PataBorder } from '@/src/components/art/PataBorder';
import { CursorZone } from '@/src/components/ui/CursorLabel';
import { GalleryLinkButton } from '@/src/components/ui/GalleryButton';

export function CommissionsBand() {
  return (
    <section
      aria-labelledby="commissions-heading"
      className="bg-forest text-paper"
    >
      <CursorZone
        label={copy.common.enquire}
        tone="paper"
        className="gallery-section"
      >
        <div className="gallery-container">
          <PataBorder variant="divider" tone="forest" className="mb-12 lg:mb-16" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            <div className="lg:col-span-7">
              <p className="gallery-label text-paper/85">
                {copy.sections.commissions.eyebrow}
              </p>
              <h2
                id="commissions-heading"
                className="gallery-h2 mt-4 text-paper"
              >
                A Patachitra made for your space, or chosen as a lasting gift.
              </h2>
              <p className="mt-6 max-w-[56ch] text-paper/90">
                We work with collectors, architects, interior designers and
                corporate buyers to select existing scrolls or commission a
                piece around a specific story and wall proportion.
              </p>
            </div>

            <div className="lg:col-span-5 flex lg:justify-end">
              <GalleryLinkButton
                href="/contact?type=commission"
                variant="paper"
              >
                {copy.sections.commissions.cta}
              </GalleryLinkButton>
            </div>
          </div>

          <PataBorder variant="divider" tone="forest" className="mt-12 lg:mt-16" />
        </div>
      </CursorZone>
    </section>
  );
}
