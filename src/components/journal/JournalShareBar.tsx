'use client';

import { useState } from 'react';
import { ArrowUpRight, Check, Link2 } from 'lucide-react';
import { copy } from '@/src/config/copy';
import { siteConfig } from '@/src/config/site';
import { buildWhatsAppUrl } from '@/src/lib/gallery';
import { cn } from '@/lib/utils';

interface JournalShareBarProps {
  title: string;
  slug: string;
  variant?: 'inline' | 'rail';
}

export function JournalShareBar({
  title,
  slug,
  variant = 'inline',
}: JournalShareBarProps) {
  const [copied, setCopied] = useState(false);

  const canonicalUrl = siteConfig.siteUrl
    ? `${siteConfig.siteUrl.replace(/\/$/, '')}/journal/${slug}`
    : null;

  const handleCopyLink = async () => {
    const shareUrl =
      canonicalUrl ??
      (typeof window !== 'undefined' ? window.location.href : `/journal/${slug}`);

    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Clipboard may be blocked in restricted contexts
    }
  };

  // Strictly hidden when siteConfig.whatsapp is null
  const whatsappShareUrl = siteConfig.whatsapp
    ? buildWhatsAppUrl(
        siteConfig.whatsapp,
        `${title} — ${siteConfig.name}${canonicalUrl ? `\n${canonicalUrl}` : ''}`
      )
    : null;

  if (variant === 'rail') {
    return (
      <div className="space-y-3 no-print">
        <p className="gallery-label text-ink-soft">{copy.journal.shareLabel}</p>

        <div className="flex flex-col items-start gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-2 min-h-[44px] w-full px-3.5 py-2 rounded-[2px] border border-hairline bg-paper text-xs font-medium uppercase tracking-[0.1em] text-ink hover:border-ink transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check
                  className="h-3.5 w-3.5 text-vermilion shrink-0"
                  aria-hidden="true"
                />
                <span className="text-vermilion">{copy.common.linkCopied}</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{copy.common.copyLink}</span>
              </>
            )}
          </button>

          {whatsappShareUrl && (
            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-between gap-2 min-h-[44px] w-full px-3.5 py-2 rounded-[2px] border border-hairline bg-paper text-xs font-medium uppercase tracking-[0.1em] text-ink hover:border-vermilion hover:text-vermilion transition-colors whitespace-nowrap"
            >
              <span>{copy.common.whatsapp}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          )}
        </div>

        {/* Accessible toast confirmation */}
        <div
          role="status"
          aria-live="polite"
          className={cn(
            'fixed bottom-6 right-6 z-50 rounded-[2px] border border-ink bg-ink text-paper px-4 py-2.5 text-xs tracking-[0.04em] shadow-sm transition-opacity duration-200 pointer-events-none',
            copied ? 'opacity-100' : 'opacity-0'
          )}
        >
          {copied ? copy.journal.linkCopiedToast : ''}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-y border-hairline py-5 no-print">
      <p className="gallery-label text-ink-soft">
        {copy.journal.shareThisStory}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-[2px] border border-hairline bg-paper text-sm text-ink hover:border-ink transition-colors cursor-pointer whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-vermilion" aria-hidden="true" />
              <span className="text-vermilion">{copy.common.linkCopied}</span>
            </>
          ) : (
            <>
              <Link2 className="h-4 w-4" aria-hidden="true" />
              <span>{copy.common.copyLink}</span>
            </>
          )}
        </button>

        {whatsappShareUrl && (
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-[2px] border border-hairline bg-paper text-sm text-ink hover:border-vermilion hover:text-vermilion transition-colors whitespace-nowrap"
          >
            <span>{copy.common.whatsapp}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>

      {/* Accessible toast confirmation */}
      <div
        role="status"
        aria-live="polite"
        className={cn(
          'fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-[2px] border border-ink bg-ink text-paper px-4 py-2.5 text-xs tracking-[0.04em] transition-opacity duration-200 pointer-events-none',
          copied ? 'opacity-100' : 'opacity-0'
        )}
      >
        {copied ? copy.journal.linkCopiedToast : ''}
      </div>
    </div>
  );
}
