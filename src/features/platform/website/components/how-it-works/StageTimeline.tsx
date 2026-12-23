import { cn } from '@/shared/utils/cn';
import type { TimelineStage } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { Reveal } from '../common/Reveal';

export interface StageTimelineProps {
  stages: TimelineStage[];
  /** Line under each owner name. */
  ownerNote: string;
  /** Stage whose owner sits outside the institution; shown in teal. */
  externalIndex?: number;
}

/** First letters of the owner, e.g. "Graduate School" → "GS". */
const initials = (name: string) =>
  name
    .split(/[\s+&]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

/** Vertical timeline: what happens at each stage and who owns the next action. */
export function StageTimeline({ stages, ownerNote, externalIndex }: StageTimelineProps) {
  return (
    <section className="relative -mt-16 pb-10 sm:-mt-20 sm:pb-14">
      <Container>
        <ol className="relative flex flex-col gap-5 md:gap-6">
          <span aria-hidden="true" className="absolute top-3 bottom-3 left-[11px] w-0.5 origin-top animate-grow-y bg-border" />
          <span aria-hidden="true" className="absolute top-3 bottom-3 right-[calc(25%-1px)] hidden w-0.5 bg-illus-line md:block" />
          {stages.map((stage, index) => (
            <li key={stage.title} className="relative grid gap-3 pl-10 md:grid-cols-2 md:items-center md:gap-10">
              <Reveal className="flex flex-col gap-1.5">
                <span
                  aria-hidden="true"
                  className="absolute top-1 left-0 inline-flex size-6 items-center justify-center rounded-full border border-illus-line bg-surface type-caption text-primary shadow-xs"
                >
                  {index + 1}
                </span>
                <h3 className="type-card-heading text-fg">{stage.title}</h3>
                <p className="type-body text-fg-muted">{stage.text}</p>
              </Reveal>
              <Reveal
                delay={120}
                className={cn(
                  'group relative flex items-center gap-4 rounded-md border border-border p-4 shadow-sm',
                  'transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-md',
                  index % 2 === 0 ? 'bg-surface' : 'bg-illus-canvas',
                )}
              >
                <span
                  className={cn(
                    'inline-flex size-10 shrink-0 items-center justify-center rounded-full type-label text-on-dark transition-transform duration-300 group-hover:scale-110',
                    index === externalIndex ? 'bg-accent' : 'bg-illus-night',
                  )}
                >
                  {initials(stage.owner)}
                </span>
                <div className="flex min-w-0 flex-col">
                  <span className="type-caption text-primary">{stage.status}</span>
                  <span className="truncate type-overline text-fg">{stage.owner}</span>
                  <span className="type-caption text-fg-muted">{ownerNote}</span>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
