import { cn } from '@/shared/utils/cn';

/** Small label above a page title, with a short bar underneath. */
export function Eyebrow({ label, className }: { label: string; className?: string }) {
  return (
    <div className={cn('flex flex-col items-start gap-2', className)}>
      <span className="rounded-pill bg-primary-soft px-3 py-1 type-label text-primary">{label}</span>
      <span aria-hidden="true" className="h-1 w-10 origin-left animate-grow-x rounded-pill bg-brand-navy/70 dark:bg-primary" />
    </div>
  );
}
