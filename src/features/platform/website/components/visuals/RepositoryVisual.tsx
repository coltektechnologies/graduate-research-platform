import { Icon } from '@/shared/components/icons';

const SHELF = [72, 92, 80, 100, 64];

/** Shelf of archived theses with a search lens moving over it. */
export function RepositoryVisual({ caption }: { caption: string }) {
  return (
    <div className="relative mx-auto w-full max-w-md rounded-lg border border-surface/80 bg-surface/70 p-6 shadow-md backdrop-blur-sm sm:p-8">
      <p className="text-micro font-semibold tracking-wider text-primary uppercase">{caption}</p>
      <div className="relative mt-6 flex h-40 items-end gap-2 sm:gap-3">
        {SHELF.map((height, index) => (
          <span
            key={height}
            style={{ height: `${height}%`, animationDelay: `${index * 300}ms` }}
            className="w-8 animate-float rounded-t-xs bg-brand-navy shadow-sm sm:w-10 dark:bg-primary"
          />
        ))}
        <span className="absolute bottom-1 left-2 inline-flex size-8 items-center justify-center rounded-full bg-success text-on-dark shadow-md">
          <Icon name="check" size="sm" />
        </span>
        <span className="absolute top-2 right-0 inline-flex size-24 animate-float items-center justify-center rounded-full border-4 border-accent bg-surface/80 text-accent shadow-lg sm:size-28">
          <Icon name="search" size="xl" />
        </span>
      </div>
    </div>
  );
}
