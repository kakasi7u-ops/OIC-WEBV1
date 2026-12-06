import { PataBorder } from '@/src/components/art/PataBorder';
import { GalleryLinkButton } from '@/src/components/ui/GalleryButton';

export default function NotFound() {
  return (
    <section className="min-h-[calc(100svh-88px)] flex items-center pt-28 pb-20">
      <div className="gallery-container">
        <div className="max-w-2xl">
          <p className="gallery-label text-ink-soft">Page not found · 404</p>
          <h1 className="gallery-h1 mt-5 text-ink">
            This scroll could not be found.
          </h1>
          <p className="mt-6 max-w-[52ch] text-ink-soft">
            The page you followed may have moved or is not part of this gallery
            catalogue yet. Return to the main room or browse our Patachitra
            collection.
          </p>

          <PataBorder variant="divider" className="my-10 max-w-md" />

          <div className="flex flex-wrap items-center gap-6">
            <GalleryLinkButton href="/" variant="primary">
              Return home
            </GalleryLinkButton>
            <GalleryLinkButton href="/artworks" variant="ghost">
              View artworks
            </GalleryLinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
