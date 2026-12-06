import Link from 'next/link';
import { siteConfig } from '@/src/config/site';
import { hasAnySocial } from '@/src/lib/gallery';
import { cn } from '@/lib/utils';

const EXPLORE_LINKS = [
  { label: 'Artworks', href: '/artworks' },
  { label: 'Patachitra', href: '/patachitra' },
  { label: 'About', href: '/about' },
  { label: 'Journal', href: '/journal' },
  { label: 'Contact', href: '/contact' },
] as const;

export function Footer() {
  const showSocials = hasAnySocial(siteConfig.socials);
  const currentYear = new Date().getFullYear();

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
    <footer className="bg-paper border-t border-hairline text-ink">
      <div className="gallery-container py-16 lg:py-20">
        <div
          className={cn(
            'grid grid-cols-1 gap-12 sm:grid-cols-2',
            showSocials ? 'lg:grid-cols-12' : 'lg:grid-cols-12'
          )}
        >
          {/* Zone 1: Wordmark + description + exact Odia script */}
          <div className={cn(showSocials ? 'lg:col-span-5' : 'lg:col-span-6')}>
            <Link
              href="/"
              className="font-serif text-2xl font-normal tracking-[0.06em] text-ink hover:text-vermilion transition-colors"
            >
              {siteConfig.name}
            </Link>
            <p className="mt-4 max-w-[40ch] text-[0.9375rem] leading-relaxed text-ink-soft">
              {siteConfig.description}
            </p>
            <p
              lang="or"
              className="mt-5 font-odia text-xl text-ink-soft/85 tracking-wide"
            >
              {siteConfig.odiaScript}
            </p>
          </div>

          {/* Zone 2: Explore */}
          <div className="lg:col-span-3">
            <h2 className="gallery-label text-ink-soft mb-4">Explore</h2>
            <ul className="space-y-2.5">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex items-center min-h-[36px] text-[0.9375rem] text-ink hover:text-vermilion transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Zone 3: Visit (null rows hidden) */}
          <div className={cn(showSocials ? 'lg:col-span-2' : 'lg:col-span-3')}>
            <h2 className="gallery-label text-ink-soft mb-4">Visit</h2>
            <address className="not-italic space-y-2.5 text-[0.9375rem] text-ink-soft">
              <p className="text-ink">{siteConfig.city}</p>
              {siteConfig.address && <p>{siteConfig.address}</p>}
              {siteConfig.hours && <p>{siteConfig.hours}</p>}
              {siteConfig.phone && (
                <p>
                  <a
                    href={`tel:${siteConfig.phone}`}
                    className="text-ink hover:text-vermilion transition-colors"
                  >
                    {siteConfig.phone}
                  </a>
                </p>
              )}
              {siteConfig.email && (
                <p>
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="text-ink hover:text-vermilion transition-colors"
                  >
                    {siteConfig.email}
                  </a>
                </p>
              )}
            </address>
          </div>

          {/* Zone 4: Socials (only rendered when configured) */}
          {showSocials && (
            <div className="lg:col-span-2">
              <h2 className="gallery-label text-ink-soft mb-4">Follow</h2>
              <ul className="space-y-2.5">
                {socialItems.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center min-h-[36px] text-[0.9375rem] text-ink hover:text-vermilion transition-colors"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Bottom legal & credit bar */}
      <div className="border-t border-hairline">
        <div className="gallery-container py-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-ink-soft">
          <p>
            © {currentYear} {siteConfig.name}. All rights reserved.
          </p>
          <p className="w-full sm:w-auto text-right ml-auto">
            Made by -{' '}
            <a
              href="https://cynerza.in"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline underline-offset-4 decoration-hairline hover:text-vermilion hover:decoration-vermilion transition-colors"
            >
              Cynerza Systems Private Limited
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
