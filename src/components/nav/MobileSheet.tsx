'use client';

import Link from 'next/link';
import { useEffect, useRef, type FocusEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Heart } from 'lucide-react';
import { siteConfig } from '@/src/config/site';
import { copy } from '@/src/config/copy';
import { buildWhatsAppUrl } from '@/src/lib/gallery';
import { EASE_GALLERY, STAGGER_TIGHT } from '@/src/lib/motion';
import { useScrollControl } from '@/src/components/layout/SmoothScrollProvider';
import { useShortlist } from '@/src/components/shortlist/ShortlistProvider';
import { PRIMARY_NAV_ITEMS } from './NavLinks';
import { CapsuleReadingProgress } from './CapsuleReadingProgress';
import { cn } from '@/lib/utils';

interface MobileSheetProps {
  open: boolean;
  hidden: boolean;
  pathname: string;
  prefersReducedMotion: boolean;
  onToggle: () => void;
  onClose: () => void;
  onFocusCapture: () => void;
  onBlurCapture: (e: FocusEvent<HTMLDivElement>) => void;
}

export function MobileSheet({
  open,
  hidden,
  pathname,
  prefersReducedMotion,
  onToggle,
  onClose,
  onFocusCapture,
  onBlurCapture,
}: MobileSheetProps) {
  const { lockScroll, unlockScroll } = useScrollControl();
  const { count: shortlistCount, openSheet: openShortlist } = useShortlist();
  const sheetRef = useRef<HTMLDivElement>(null);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const prevOpenRef = useRef(false);

  const isRouteActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const whatsappHref = buildWhatsAppUrl(
    siteConfig.whatsapp,
    copy.nav.mobileWhatsappMessage(siteConfig.name)
  );

  // Lock page scroll & stop Lenis when open; manage initial & return focus
  useEffect(() => {
    if (open) {
      lockScroll();
      prevOpenRef.current = true;
      const timer = window.setTimeout(() => {
        firstLinkRef.current?.focus();
      }, 60);
      return () => {
        window.clearTimeout(timer);
        unlockScroll();
      };
    }

    if (prevOpenRef.current) {
      prevOpenRef.current = false;
      toggleButtonRef.current?.focus();
    }
    return undefined;
  }, [open, lockScroll, unlockScroll]);

  // Escape & focus trap while open
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && sheetRef.current) {
        const focusable = Array.from(
          sheetRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const morphTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.48, ease: EASE_GALLERY };

  return (
    <div
      className="lg:hidden"
      onFocus={onFocusCapture}
      onBlur={onBlurCapture}
    >
      {/* Dimmed backdrop behind expanded sheet */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-sheet-backdrop"
            aria-hidden="true"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.35, ease: EASE_GALLERY }
            }
            className="fixed inset-0 z-40 bg-ink/40"
          />
        )}
      </AnimatePresence>

      {/* Fixed centered floating capsule that morphs IN PLACE into the 28px rounded sheet */}
      <div
        className={cn(
          'fixed inset-x-0 z-50 flex justify-center pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          open
            ? 'top-[calc(12px+env(safe-area-inset-top))] translate-y-0'
            : 'top-[calc(16px+env(safe-area-inset-top))]',
          !open && hidden && '-translate-y-[150%]',
          prefersReducedMotion && 'transition-none'
        )}
      >
        <motion.div
          ref={sheetRef}
          id="mobile-capsule-sheet"
          layout={!prefersReducedMotion}
          transition={morphTransition}
          role={open ? 'dialog' : undefined}
          aria-modal={open ? true : undefined}
          aria-label={open ? copy.nav.mobileDialogAriaLabel : undefined}
          style={{
            borderRadius: open ? 28 : 999,
          }}
          className={cn(
            'pointer-events-auto relative w-[calc(100%-24px)] border border-hairline capsule-surface overflow-hidden flex flex-col will-change-[transform,width,height,border-radius]',
            open
              ? 'h-[calc(100svh-24px-env(safe-area-inset-top)-env(safe-area-inset-bottom))]'
              : 'h-[60px]'
          )}
        >
          {/* Inner double-hairline frame inset 3px + single centered ochre diamond */}
          <span
            aria-hidden="true"
            style={{ borderRadius: open ? 25 : 996 }}
            className="pointer-events-none absolute inset-[3px] border border-hairline"
          />
          <CapsuleReadingProgress
            active={
              !open &&
              pathname.startsWith('/journal/') &&
              pathname !== '/journal'
            }
            prefersReducedMotion={prefersReducedMotion}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[3px] left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 h-[5px] w-[5px] rotate-45 bg-ochre"
          />

          {/* Top bar: Wordmark left + Menu/Close concentric capsule right */}
          <div className="relative z-10 h-[60px] shrink-0 pl-5 pr-[8px] flex items-center justify-between gap-4">
            <motion.div layout="position" transition={morphTransition}>
              <Link
                href="/"
                onClick={open ? onClose : undefined}
                className="inline-flex items-center min-h-[44px] font-serif text-[1.1875rem] font-normal tracking-[0.06em] text-ink whitespace-nowrap hover:text-vermilion transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion rounded-full px-1"
              >
                {siteConfig.name}
              </Link>
            </motion.div>

            <motion.div
              layout="position"
              transition={morphTransition}
              className="flex items-center gap-1.5"
            >
              {shortlistCount > 0 && !open && (
                <button
                  type="button"
                  onClick={openShortlist}
                  aria-label={copy.nav.shortlistBadgeAriaLabel(shortlistCount)}
                  className="inline-flex items-center justify-center gap-1 min-h-[44px] min-w-[44px] px-3 rounded-full border border-hairline bg-paper-deep/90 text-xs font-medium text-ink tabular-nums hover:border-vermilion hover:text-vermilion transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                >
                  <Heart
                    className="h-3.5 w-3.5 fill-vermilion text-vermilion"
                    aria-hidden="true"
                  />
                  <span>{shortlistCount}</span>
                </button>
              )}

              <button
                ref={toggleButtonRef}
                type="button"
                aria-expanded={open}
                aria-controls="mobile-capsule-sheet"
                onClick={onToggle}
                className={cn(
                  'inline-flex items-center justify-center min-h-[44px] min-w-[78px] px-4 rounded-full border text-xs font-medium uppercase tracking-[0.14em] whitespace-nowrap cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion',
                  open
                    ? 'border-ink bg-ink text-paper hover:bg-vermilion hover:border-vermilion'
                    : 'border-hairline bg-paper-deep/90 text-ink hover:border-ink'
                )}
              >
                {open ? copy.nav.close : copy.nav.menu}
              </button>
            </motion.div>
          </div>

          {/* Expanded sheet content */}
          <AnimatePresence>
            {open && (
              <motion.div
                key="mobile-sheet-body"
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 0.3, ease: EASE_GALLERY }
                }
                className="relative z-10 flex-1 overflow-y-auto px-5 sm:px-7 pt-3 pb-6 flex flex-col justify-between gap-6 border-t border-hairline/70"
              >
                <nav
                  aria-label={copy.nav.mobileAriaLabel}
                  className="flex-1 flex flex-col justify-center"
                >
                  <ul className="divide-y divide-hairline">
                    {PRIMARY_NAV_ITEMS.map((item, idx) => {
                      const active = isRouteActive(item.href);
                      return (
                        <li key={item.href} className="overflow-hidden">
                          <motion.div
                            initial={
                              prefersReducedMotion
                                ? { opacity: 0 }
                                : { y: '100%' }
                            }
                            animate={
                              prefersReducedMotion ? { opacity: 1 } : { y: '0%' }
                            }
                            transition={
                              prefersReducedMotion
                                ? { duration: 0 }
                                : {
                                    duration: 0.5,
                                    delay: 0.06 + idx * STAGGER_TIGHT,
                                    ease: EASE_GALLERY,
                                  }
                            }
                          >
                            <Link
                              ref={idx === 0 ? firstLinkRef : undefined}
                              href={item.href}
                              aria-current={active ? 'page' : undefined}
                              onClick={onClose}
                              className={cn(
                                'flex items-baseline justify-between gap-4 py-3 min-h-[52px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion',
                                active
                                  ? 'text-vermilion'
                                  : 'text-ink hover:text-vermilion'
                              )}
                            >
                              <span className="inline-flex items-center gap-3 font-serif font-light text-[clamp(2.25rem,9vw,3.25rem)] leading-[1.06] tracking-[-0.02em]">
                                <span>{item.label}</span>
                                {active && (
                                  <span
                                    aria-hidden="true"
                                    className="h-[6px] w-[6px] rotate-45 bg-vermilion shrink-0"
                                  />
                                )}
                              </span>
                              <span className="text-xs font-medium tracking-[0.14em] text-ink-soft tabular-nums shrink-0">
                                0{idx + 1}
                              </span>
                            </Link>
                          </motion.div>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                {/* Bottom Enquire capsule button, optional direct contacts, city */}
                <div className="shrink-0 space-y-4">
                  <Link
                    href="/contact"
                    onClick={onClose}
                    className="inline-flex w-full items-center justify-center min-h-[48px] px-6 py-3 rounded-full bg-vermilion text-paper text-sm font-medium tracking-[0.04em] hover:bg-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                  >
                    {copy.nav.enquire}
                  </Link>

                  <div className="pt-3 border-t border-hairline flex flex-wrap items-center justify-between gap-3 text-xs text-ink-soft">
                    <span>{siteConfig.city}</span>

                    {(siteConfig.phone || siteConfig.email || whatsappHref) && (
                      <div className="flex flex-wrap items-center gap-4">
                        {siteConfig.phone && (
                          <a
                            href={`tel:${siteConfig.phone}`}
                            className="inline-flex items-center min-h-[44px] text-ink hover:text-vermilion transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                          >
                            {siteConfig.phone}
                          </a>
                        )}
                        {siteConfig.email && (
                          <a
                            href={`mailto:${siteConfig.email}`}
                            className="inline-flex items-center min-h-[44px] text-ink hover:text-vermilion transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                          >
                            {siteConfig.email}
                          </a>
                        )}
                        {whatsappHref && (
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 min-h-[44px] text-vermilion font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion"
                          >
                            {copy.common.whatsapp}
                            <ArrowUpRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
