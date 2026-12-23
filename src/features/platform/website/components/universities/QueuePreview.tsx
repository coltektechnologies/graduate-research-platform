import { staggerStyle } from '@/shared/utils/stagger';
import type { QueueRow } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { Reveal } from '../common/Reveal';

export interface QueuePreviewProps {
  title: string;
  rows: QueueRow[];
}

/** Phone-only preview of the Graduate School queues, shown under the hero. */
export function QueuePreview({ title, rows }: QueuePreviewProps) {
  return (
    <section className="py-6 md:hidden">
      <Container>
        <Reveal className="rounded-lg border border-border bg-surface p-5 shadow-sm">
          <h2 className="type-card-heading text-fg">{title}</h2>
          <ul className="stagger mt-4 flex flex-col gap-2">
            {rows.map((row, index) => (
              <li
                key={row.label}
                style={staggerStyle(index)}
                className="flex items-center justify-between rounded-sm bg-surface-muted px-3 py-2.5 type-label text-fg"
              >
                {row.label}
                <span className="rounded-pill bg-surface px-2 py-0.5 type-caption text-fg-muted tabular-nums">{row.count}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
