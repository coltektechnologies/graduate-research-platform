import { Avatar } from '@/shared/components/ui';
import type { TimelineStage } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { Reveal } from '../common/Reveal';

/** Vertical timeline: what happens at each stage and who owns the next action. */
export function StageTimeline({ stages }: { stages: TimelineStage[] }) {
  return (
    <section className="py-12 sm:py-16">
      <Container>
        <ol className="relative flex flex-col gap-6 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-0.5 before:bg-border md:gap-8">
          {stages.map((stage, index) => (
            <li key={stage.title} className="relative grid gap-4 pl-12 md:grid-cols-2 md:items-center md:gap-10">
              <span className="absolute top-0 left-0 inline-flex size-8 items-center justify-center rounded-full border-2 border-primary bg-surface text-micro font-semibold text-primary shadow-sm">
                {String(index + 1).padStart(2, '0')}
              </span>
              <Reveal className="flex flex-col gap-1.5">
                <h3 className="text-body-lg font-semibold text-fg">{stage.title}</h3>
                <p className="text-body text-fg-muted">{stage.text}</p>
              </Reveal>
              <Reveal
                delay={120}
                className="flex items-center gap-3 rounded-md border border-border bg-surface p-4 shadow-xs transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-md"
              >
                <Avatar name={stage.owner} size="md" className="bg-brand-navy text-on-dark" />
                <div className="flex min-w-0 flex-col">
                  <span className="text-micro font-semibold tracking-wide text-primary uppercase">{stage.status}</span>
                  <span className="truncate text-body font-semibold text-fg">{stage.owner}</span>
                  <span className="text-caption text-fg-muted">Owns the next action at this stage</span>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
