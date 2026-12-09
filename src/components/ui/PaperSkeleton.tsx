import { cn } from '@/lib/utils';
import { copy } from '@/src/config/copy';

interface PaperSkeletonProps {
  className?: string;
}

/** Subtle paper-toned loading placeholder block. */
export function PaperSkeleton({ className }: PaperSkeletonProps) {
  return <div aria-hidden="true" className={cn('paper-skeleton', className)} />;
}

/** Loading skeleton for the artworks catalogue route. */
export function CatalogLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-label={copy.loading.collectionAriaLabel}
      className="gallery-container py-12"
    >
      <div className="mb-8 flex gap-2 overflow-hidden">
        {Array.from({ length: 5 }).map((_, idx) => (
          <PaperSkeleton key={idx} className="h-9 w-28 shrink-0" />
        ))}
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="space-y-3">
            <PaperSkeleton className="aspect-[3/4] w-full" />
            <PaperSkeleton className="h-4 w-3/4" />
            <PaperSkeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Loading skeleton for the journal archive route. */
export function JournalLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-label={copy.loading.journalAriaLabel}
      className="space-y-10 py-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <PaperSkeleton className="lg:col-span-6 aspect-[3/2] w-full" />
        <div className="lg:col-span-6 space-y-4">
          <PaperSkeleton className="h-3 w-24" />
          <PaperSkeleton className="h-10 w-3/4" />
          <PaperSkeleton className="h-4 w-full" />
          <PaperSkeleton className="h-4 w-5/6" />
        </div>
      </div>
    </div>
  );
}

/** Loading skeleton for the contact enquiry workspace. */
export function FormLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-label={copy.loading.formAriaLabel}
      className="space-y-4 py-4"
    >
      <PaperSkeleton className="h-11 w-full" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <PaperSkeleton className="h-11 w-full" />
        <PaperSkeleton className="h-11 w-full" />
      </div>
      <PaperSkeleton className="h-11 w-full" />
      <PaperSkeleton className="h-24 w-full" />
      <PaperSkeleton className="h-12 w-40" />
    </div>
  );
}
