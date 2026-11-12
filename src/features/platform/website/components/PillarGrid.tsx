import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import type { Pillar } from '../content';

/** Three product domains: lifecycle, examination, repository. */
export function PillarGrid({ pillars, className }: { pillars: Pillar[]; className?: string }) {
  return (
    <ul className={cn('grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-3', className)}>
      {pillars.map((pillar, index) => (
        <li key={pillar.title} className="flex flex-col gap-3 bg-surface p-6">
          <div className="flex items-center justify-between">
            <span className="inline-flex size-10 items-center justify-center rounded-sm bg-primary-soft text-primary">
              <Icon name={pillar.icon} size="md" />
            </span>
            <span className="text-caption font-medium tabular-nums text-fg-subtle">0{index + 1}</span>
          </div>
          <h3 className="text-section font-semibold text-fg">{pillar.title}</h3>
          <p className="text-body text-fg-muted">{pillar.body}</p>
        </li>
      ))}
    </ul>
  );
}
