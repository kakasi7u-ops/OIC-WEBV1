import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'paper' | 'outline' | 'ghost';

interface GalleryLinkButtonProps {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  external?: boolean;
  onClick?: () => void;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-vermilion text-paper border border-vermilion hover:bg-ink hover:border-ink',
  paper:
    'bg-paper text-ink border border-paper hover:bg-paper-deep hover:border-paper-deep',
  outline:
    'bg-transparent text-ink border border-hairline hover:border-ink',
  ghost:
    'bg-transparent text-ink border-b border-hairline hover:border-vermilion hover:text-vermilion px-0 min-h-[44px]',
};

export function GalleryLinkButton({
  href,
  children,
  variant = 'primary',
  className,
  external = false,
  onClick,
}: GalleryLinkButtonProps) {
  const base =
    variant === 'ghost'
      ? 'inline-flex items-center gap-2 text-sm font-medium tracking-[0.02em] whitespace-nowrap shrink-0 transition-[color,border-color,transform] duration-300 active:translate-y-px'
      : 'inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-[2px] text-sm font-medium tracking-[0.03em] whitespace-nowrap shrink-0 transition-[color,background-color,border-color,transform] duration-300 active:translate-y-px active:scale-[0.99]';

  const classes = cn(base, variantClasses[variant], className);

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        onClick={onClick}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} onClick={onClick}>
      {children}
    </Link>
  );
}
