import { GalleryLinkButton } from '@/src/components/ui/GalleryButton';

export function CommissionsBand() {
  return (
    <section
      aria-labelledby="commissions-heading"
      className="gallery-section bg-forest text-paper"
    >
      <div className="gallery-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          <div className="lg:col-span-7">
            <p className="gallery-label text-paper/75">
              Commissions &amp; gifting
            </p>
            <h2
              id="commissions-heading"
              className="gallery-h2 mt-4 text-paper"
            >
              A Patachitra made for your space, or chosen as a lasting gift.
            </h2>
            <p className="mt-5 max-w-[56ch] text-paper/85">
              We work with collectors, architects, interior designers and
              corporate buyers to select existing scrolls or commission a piece
              around a specific story and wall proportion.
            </p>
          </div>

          <div className="lg:col-span-5 flex lg:justify-end">
            <GalleryLinkButton
              href="/contact?type=commission"
              variant="paper"
            >
              Commission a piece
            </GalleryLinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
