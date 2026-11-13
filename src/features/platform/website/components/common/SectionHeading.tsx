import { cn } from '@/shared/utils/cn';

export interface SectionHeadingProps {
  title: string;
  text?: string;
  className?: string;
}

/** Title and optional intro line at the top of a section. */
export function SectionHeading({ title, text, className }: SectionHeadingProps) {
  return (
    <div className={cn('flex max-w-2xl flex-col gap-2', className)}>
      <h2 className="text-page-title-sm font-semibold tracking-tight text-fg sm:text-page-title">{title}</h2>
      {text && <p className="text-body-lg text-fg-muted">{text}</p>}
    </div>
  );
}
