import { cn } from '@/shared/utils/cn';
import type { HubPoint } from '@/features/platform/website/types';

export interface ControlPlaneProps {
  title: string;
  text: string;
  /** Four areas, tinted blue, grey, amber and green. */
  areas: HubPoint[];
  footnote: string;
}

const TINTS = ['bg-primary-soft', 'bg-surface-muted', 'bg-warning-soft', 'bg-success-soft'];

/** Small white card listing what an institution controls. */
export function ControlPlane({ title, text, areas, footnote }: ControlPlaneProps) {
  return (
    <figure className="rounded-lg border border-border bg-surface p-5 shadow-sm sm:p-6">
      <figcaption className="flex flex-col gap-1">
        <span className="type-card-heading text-fg">{title}</span>
        <span className="type-caption text-fg-muted">{text}</span>
      </figcaption>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {areas.map((area, index) => (
          <li
            key={area.title}
            style={{ animationDelay: `${200 + index * 110}ms` }}
            className={cn(
              'flex animate-node-in flex-col gap-1 rounded-md border border-border p-3 transition-transform duration-300 hover:-translate-y-1',
              TINTS[index % TINTS.length],
            )}
          >
            <span aria-hidden="true" className="relative mb-2 inline-flex size-5">
              <span style={{ animationDelay: `${index * 0.5}s` }} className="absolute inset-0 animate-pulse-ring rounded-full bg-primary" />
              <span className="relative size-5 rounded-full bg-primary" />
            </span>
            <span className="type-label text-fg">{area.title}</span>
            <span className="type-caption text-fg-muted">{area.caption}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 border-t border-border pt-3 type-caption text-fg-muted">{footnote}</p>
    </figure>
  );
}
