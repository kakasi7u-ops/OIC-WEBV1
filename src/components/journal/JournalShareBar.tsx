'use client';

import { useState } from 'react';
import { ArrowUpRight, Check, Link2 } from 'lucide-react';
import { siteConfig } from '@/src/config/site';
import { buildWhatsAppUrl } from '@/src/lib/gallery';

interface JournalShareBarProps {
  title: string;
  slug: string;
}

export function JournalShareBar({ title, slug }: JournalShareBarProps) {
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
      window.setTimeout(() => setCopied(false), 2500);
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

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-y border-hairline py-5">
      <p className="gallery-label text-ink-soft">Share this essay</p>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-[2px] border border-hairline bg-paper text-sm text-ink hover:border-ink transition-colors cursor-pointer whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-vermilion" aria-hidden="true" />
              <span>Link copied</span>
            </>
          ) : (
            <>
              <Link2 className="h-4 w-4" aria-hidden="true" />
              <span>Copy link</span>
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
            <span>WhatsApp</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>

      <span className="sr-only" role="status" aria-live="polite">
        {copied ? 'Essay link copied to clipboard.' : ''}
      </span>
    </div>
  );
}
