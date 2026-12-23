import { cn } from '@/shared/utils/cn';

export interface SectionHeadingProps {
  title: string;
  text?: string;
  className?: string;
}

/** Title and optional intro line at the top of a section. */
export function SectionHeading({ title, text, className }: SectionHeadingProps) {
  return (
    <div className={cn('flex max-w-3xl flex-col gap-2', className)}>
      <h2 className="type-section text-fg sm:type-page-title">{title}</h2>
      {text && <p className="type-body text-fg-muted">{text}</p>}
    </div>
  );
}
