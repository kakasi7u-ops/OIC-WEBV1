import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PataBorderFrameProps {
  variant?: 'frame';
  children: ReactNode;
  className?: string;
  /** When true, border ornament stays quiet until parent group hover/focus */
  interactive?: boolean;
  /** Subtle accent tone for hero framing */
  prominent?: boolean;
}

interface PataBorderDividerProps {
  variant: 'divider';
  className?: string;
  tone?: 'paper' | 'forest';
}

type PataBorderProps = PataBorderFrameProps | PataBorderDividerProps;

function DiamondDotStrip({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 10"
      className={cn('h-[10px] w-[120px] shrink-0', className)}
      fill="none"
    >
      <circle cx="8" cy="5" r="1.2" fill="currentColor" opacity="0.65" />
      <path d="M22 2.2L25.5 5L22 7.8L18.5 5L22 2.2Z" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="36" cy="5" r="1.2" fill="currentColor" opacity="0.65" />
      <path d="M50 2.2L53.5 5L50 7.8L46.5 5L50 2.2Z" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="60" cy="5" r="1.5" fill="var(--color-ochre)" opacity="0.85" />
      <path d="M70 2.2L73.5 5L70 7.8L66.5 5L70 2.2Z" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="84" cy="5" r="1.2" fill="currentColor" opacity="0.65" />
      <path d="M98 2.2L101.5 5L98 7.8L94.5 5L98 2.2Z" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="112" cy="5" r="1.2" fill="currentColor" opacity="0.65" />
    </svg>
  );
}

function CornerOrnament({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 18 18"
      className={cn('h-[18px] w-[18px] pointer-events-none', className)}
      fill="none"
    >
      <path d="M1 12V1H12" stroke="currentColor" strokeWidth="1" />
      <path d="M4.5 9.5V4.5H9.5" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
      <path
        d="M8.5 6.5L10.5 8.5L8.5 10.5L6.5 8.5L8.5 6.5Z"
        fill="var(--color-ochre)"
        opacity="0.85"
      />
    </svg>
  );
}

export function PataBorder(props: PataBorderProps) {
  if (props.variant === 'divider') {
    const isForest = props.tone === 'forest';
    return (
      <div
        role="presentation"
        className={cn('flex items-center gap-4 w-full', props.className)}
      >
        <div
          className={cn(
            'flex-1 flex flex-col gap-[3px]',
            isForest ? 'opacity-30' : 'opacity-100'
          )}
        >
          <span className="block h-px w-full bg-hairline" />
          <span className="block h-px w-full bg-hairline opacity-55" />
        </div>
        <DiamondDotStrip
          className={isForest ? 'text-paper/60' : 'text-ink-soft/60'}
        />
        <div
          className={cn(
            'flex-1 flex flex-col gap-[3px]',
            isForest ? 'opacity-30' : 'opacity-100'
          )}
        >
          <span className="block h-px w-full bg-hairline" />
          <span className="block h-px w-full bg-hairline opacity-55" />
        </div>
      </div>
    );
  }

  const { children, className, interactive = false, prominent = false } = props;

  return (
    <div
      className={cn(
        'relative rounded-[2px]',
        prominent ? 'p-[12px]' : 'p-[10px]',
        className
      )}
    >
      {/* Outer hairline */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-[3px] rounded-[2px] border transition-colors duration-500',
          interactive
            ? 'border-hairline/75 group-hover:border-ink-soft/75 group-focus-within:border-vermilion'
            : 'border-hairline'
        )}
      />

      {/* Inner hairline */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-[7px] rounded-[2px] border transition-opacity duration-500',
          interactive
            ? 'border-hairline/75 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
            : 'border-hairline/80 opacity-100'
        )}
      />

      {/* Repeating diamond-dot centre ornament along top & bottom edges (kept inside bounds) */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute left-1/2 top-[1px] -translate-x-1/2 bg-paper px-2 transition-opacity duration-500',
          interactive
            ? 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
            : 'opacity-100'
        )}
      >
        <DiamondDotStrip className="text-ink-soft/70 h-[9px] w-[96px]" />
      </span>

      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute left-1/2 bottom-[1px] -translate-x-1/2 bg-paper px-2 transition-opacity duration-500',
          interactive
            ? 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
            : 'opacity-100'
        )}
      >
        <DiamondDotStrip className="text-ink-soft/70 h-[9px] w-[96px]" />
      </span>

      {/* Refined corner register marks */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-[4px] transition-opacity duration-500 text-ink-soft/55',
          interactive
            ? 'opacity-0 group-hover:opacity-100 group-focus-within:opacity-100'
            : 'opacity-90'
        )}
      >
        <CornerOrnament className="absolute top-0 left-0" />
        <CornerOrnament className="absolute top-0 right-0 rotate-90" />
        <CornerOrnament className="absolute bottom-0 right-0 rotate-180" />
        <CornerOrnament className="absolute bottom-0 left-0 -rotate-90" />
      </span>

      <div className="relative z-10">{children}</div>
    </div>
  );
}
