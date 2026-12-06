import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '@/src/config/site';
import { buildWhatsAppUrl } from '@/src/lib/gallery';
import { GalleryLinkButton } from '@/src/components/ui/GalleryButton';

export function ClosingStrip() {
  const whatsappUrl = buildWhatsAppUrl(
    siteConfig.whatsapp,
    `Hi ${siteConfig.name}, I found a Patachitra piece I would like to enquire about.`
  );

  return (
    <section
      aria-labelledby="closing-cta-heading"
      className="bg-vermilion text-paper py-16 sm:py-20"
    >
      <div className="gallery-container flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <h2 id="closing-cta-heading" className="gallery-h2 text-paper">
            Found a piece you love?
          </h2>
          <p className="mt-2.5 max-w-[52ch] text-paper/90">
            Write to us with the artwork title, or share the dimensions of the
            wall you have in mind.
          </p>
        </div>

        <div className="shrink-0">
          {whatsappUrl ? (
            <GalleryLinkButton href={whatsappUrl} variant="paper" external>
              WhatsApp us
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </GalleryLinkButton>
          ) : (
            <GalleryLinkButton href="/contact" variant="paper">
              Enquire
            </GalleryLinkButton>
          )}
        </div>
      </div>
    </section>
  );
}
