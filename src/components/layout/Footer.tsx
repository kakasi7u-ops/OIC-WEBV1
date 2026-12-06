import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { siteConfig } from '@/src/config/site';
import { buildWhatsAppUrl, hasAnySocial } from '@/src/lib/gallery';
import { GalleryLinkButton } from '@/src/components/ui/GalleryButton';

const EXPLORE_LINKS = [
  { label: 'Artworks', href: '/artworks' },
  { label: 'Patachitra', href: '/patachitra' },
  { label: 'About', href: '/about' },
  { label: 'Journal', href: '/journal' },
  { label: 'Contact', href: '/contact' },
] as const;

const ENQUIRE_LINKS = [
  { label: 'Buy an artwork', href: '/contact?type=buy' },
  { label: 'Commission a piece', href: '/contact?type=commission' },
  { label: 'Corporate gifting', href: '/contact?type=gifting' },
  { label: 'Gallery visit', href: '/contact?type=visit' },
] as const;

export function Footer() {
  const showSocials = hasAnySocial(siteConfig.socials);
  const currentYear = new Date().getFullYear();

  const whatsappUrl = buildWhatsAppUrl(
    siteConfig.whatsapp,
    `Hi ${siteConfig.name}, I found a Patachitra piece I would like to enquire about.`
  );

  const socialItems = [
    siteConfig.socials.instagram
      ? { label: 'Instagram', href: siteConfig.socials.instagram }
      : null,
    siteConfig.socials.facebook
      ? { label: 'Facebook', href: siteConfig.socials.facebook }
      : null,
    siteConfig.socials.youtube
      ? { label: 'YouTube', href: siteConfig.socials.youtube }
      : null,
  ].filter((item): item is { label: string; href: string } => item !== null);

  return (
    <footer className="footer-atmosphere text-paper">
      {/* Upper centered closing CTA inside the seamless atmospheric wash */}
      <div className="gallery-container pt-44 sm:pt-52 lg:pt-60 pb-16 sm:pb-20">
        <div className="mx-auto max-w-[38rem] text-center">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-light leading-[1.15] tracking-[-0.015em] text-paper text-balance">
            Found a piece you love? If a story speaks to you, let’s talk.
          </h2>
          <p className="mt-4 mx-auto max-w-[44ch] text-sm sm:text-[0.9375rem] leading-relaxed text-paper/80">
            Write to us with the artwork title, or share the dimensions of the
            wall you have in mind.
          </p>

          <div className="mt-8 flex justify-center">
            {whatsappUrl ? (
              <GalleryLinkButton
                href={whatsappUrl}
                variant="paper"
                external
                className="px-7"
              >
                WhatsApp us
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </GalleryLinkButton>
            ) : (
              <GalleryLinkButton href="/contact" variant="paper" className="px-7">
                Enquire now
              </GalleryLinkButton>
            )}
          </div>
        </div>

        {/* Middle structured brand + directory row */}
        <div className="mt-24 sm:mt-32 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10 items-start">
          {/* Left brand block + exact Odia script */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-3 font-serif text-2xl font-normal tracking-[0.06em] text-paper hover:text-paper/80 transition-colors"
            >
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-paper/35 bg-paper/10"
              >
                <span className="h-2 w-2 rotate-45 bg-ochre" />
              </span>
              <span>{siteConfig.name}</span>
            </Link>

            <p className="mt-4 max-w-[36ch] text-sm leading-relaxed text-paper/75">
              {siteConfig.description}
            </p>

            <p
              lang="or"
              className="mt-5 font-odia text-xl text-paper/80 tracking-wide"
            >
              {siteConfig.odiaScript}
            </p>
          </div>

          {/* Right 3-column directory */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-10">
            <div>
              <h3 className="gallery-label text-paper/90 mb-4">Explore</h3>
              <ul className="space-y-2">
                {EXPLORE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center min-h-[34px] text-sm text-paper/75 hover:text-paper transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="gallery-label text-paper/90 mb-4">Enquire</h3>
              <ul className="space-y-2">
                {ENQUIRE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex items-center min-h-[34px] text-sm text-paper/75 hover:text-paper transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="gallery-label text-paper/90 mb-4">Visit</h3>
              <address className="not-italic space-y-2 text-sm text-paper/75">
                <p className="text-paper/90">{siteConfig.city}</p>
                {siteConfig.address && <p>{siteConfig.address}</p>}
                {siteConfig.hours && <p>{siteConfig.hours}</p>}
                {siteConfig.phone && (
                  <p>
                    <a
                      href={`tel:${siteConfig.phone}`}
                      className="text-paper/80 hover:text-paper transition-colors"
                    >
                      {siteConfig.phone}
                    </a>
                  </p>
                )}
                {siteConfig.email && (
                  <p>
                    <a
                      href={`mailto:${siteConfig.email}`}
                      className="text-paper/80 hover:text-paper transition-colors break-all"
                    >
                      {siteConfig.email}
                    </a>
                  </p>
                )}
                {siteConfig.mapsUrl && (
                  <p className="pt-1">
                    <a
                      href={siteConfig.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-paper/85 hover:text-paper underline underline-offset-4 transition-colors"
                    >
                      Directions
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </p>
                )}
              </address>
            </div>
          </div>
        </div>

        {/* Bottom floor bar */}
        <div className="mt-20 sm:mt-24 pt-8 border-t border-paper/15 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between text-xs text-paper/70">
          <div className="space-y-0.5">
            <p>Copyright © {currentYear} {siteConfig.name}.</p>
            <p>All rights reserved.</p>
          </div>

          <div className="flex flex-col items-end gap-3 w-full sm:w-auto sm:ml-auto">
            {showSocials && (
              <ul className="flex flex-wrap items-center justify-end gap-5">
                {socialItems.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-paper/75 hover:text-paper transition-colors"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}

            <p className="w-full sm:w-auto text-right ml-auto">
              Made by -{' '}
              <a
                href="https://cynerza.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-paper/90 underline underline-offset-4 decoration-paper/35 hover:text-paper hover:decoration-paper transition-colors"
              >
                Cynerza Systems Private Limited
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
