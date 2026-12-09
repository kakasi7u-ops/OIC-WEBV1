'use client';

import { Heart } from 'lucide-react';
import { copy } from '@/src/config/copy';
import { useShortlist } from './ShortlistProvider';
import { cn } from '@/lib/utils';

interface ShortlistButtonProps {
  slug: string;
  title: string;
  variant?: 'card' | 'detail';
  className?: string;
}

/**
 * Accessible shortlist toggle (>= 44x44px hit target, aria-pressed).
 * - Card variant sits outside the card <Link> so interactive HTML stays valid.
 * - Detail variant renders a labelled archival gallery button.
 */
export function ShortlistButton({
  slug,
  title,
  variant = 'card',
  className,
}: ShortlistButtonProps) {
  const { isSaved, toggle } = useShortlist();
  const saved = isSaved(slug);

  const label = saved
    ? copy.shortlist.removeAriaLabel(title)
    : copy.shortlist.saveAriaLabel(title);

  if (variant === 'detail') {
    return (
      <button
        type="button"
        onClick={() => toggle(slug)}
        aria-pressed={saved}
        aria-label={label}
        className={cn(
          'inline-flex items-center justify-center gap-2 min-h-[48px] px-4 py-3 rounded-[2px] border text-sm font-medium active:translate-y-px active:scale-[0.99] transition-[color,background-color,border-color,transform] duration-200 cursor-pointer whitespace-nowrap',
          saved
            ? 'border-vermilion bg-paper-deep text-vermilion'
            : 'border-hairline bg-paper text-ink hover:border-ink',
          className
        )}
      >
        <Heart
          className={cn('h-4 w-4', saved && 'fill-vermilion text-vermilion')}
          aria-hidden="true"
        />
        <span>
          {saved ? copy.shortlist.shortlistedLabel : copy.shortlist.shortlistLabel}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle(slug)}
      aria-pressed={saved}
      aria-label={label}
      className={cn(
        'inline-flex items-center justify-center h-[44px] w-[44px] rounded-[2px] border transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.96] cursor-pointer',
        saved
          ? 'border-vermilion bg-paper text-vermilion'
          : 'border-hairline bg-paper/95 text-ink-soft hover:border-ink hover:text-vermilion',
        className
      )}
    >
      <Heart
        className={cn('h-4 w-4', saved && 'fill-vermilion text-vermilion')}
        aria-hidden="true"
      />
    </button>
  );
}
