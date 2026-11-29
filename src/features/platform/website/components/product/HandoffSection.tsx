import { cn } from '@/shared/utils/cn';
import type { TaggedItem } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { Reveal } from '../common/Reveal';

export interface HandoffSectionProps {
  title: string;
  text: string;
  items: TaggedItem[];
  closing: { overline: string; title: string; stops: number };
}

const EDGES = ['before:bg-primary', 'before:bg-accent', 'before:bg-primary'];

/** Light panel with three protection cards and a navy summary card. Phones show the summary card only. */
export function HandoffSection({ title, text, items, closing }: HandoffSectionProps) {
  return (
    <section className="py-6 sm:py-8">
      <Container>
        <Reveal className="flex flex-col gap-6 rounded-lg border border-illus-line bg-illus-canvas p-6 sm:p-8">
          <div className="flex flex-col gap-2">
            <h2 className="type-section text-primary">{title}</h2>
            <p className="max-w-4xl type-body text-fg-muted">{text}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, index) => (
              <Reveal
                key={item.title}
                delay={index * 90}
                className={cn(
                  'relative hidden flex-col gap-2 overflow-hidden rounded-md border border-border bg-surface p-5 pt-6 shadow-xs sm:flex',
                  'transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-md',
                  'before:absolute before:inset-x-0 before:top-0 before:h-1',
                  EDGES[index % EDGES.length],
                )}
              >
                <span className="w-fit rounded-pill bg-primary-soft px-2.5 py-0.5 type-caption text-primary">{item.tag}</span>
                <h3 className="type-card-heading text-fg">{item.title}</h3>
                <p className="type-body text-fg-muted">{item.text}</p>
              </Reveal>
            ))}
            <Reveal
              delay={items.length * 90}
              className="flex flex-col justify-between gap-5 rounded-md bg-illus-night p-5 text-on-dark shadow-md dark:border dark:border-border"
            >
              <div className="flex flex-col gap-2">
                <span className="type-overline text-illus-glow">{closing.overline}</span>
                <p className="type-section text-on-dark">{closing.title}</p>
              </div>
              <ol aria-hidden="true" className="relative flex items-center justify-between">
                <span className="absolute inset-x-1 top-1/2 h-1 -translate-y-1/2 origin-left animate-grow-x rounded-pill bg-accent/60" />
                {Array.from({ length: closing.stops }, (_, index) => (
                  <li
                    key={index}
                    style={{ animationDelay: `${300 + index * 120}ms` }}
                    className={cn(
                      'relative size-4 animate-node-in rounded-full',
                      index === closing.stops - 1 ? 'bg-illus-gold' : 'bg-illus-glow',
                    )}
                  />
                ))}
              </ol>
            </Reveal>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
