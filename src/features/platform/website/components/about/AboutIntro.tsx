import { cn } from '@/shared/utils/cn';
import type { FeatureItem } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { Reveal } from '../common/Reveal';

export interface AboutIntroProps {
  why: FeatureItem & { steps: string[] };
  goal: FeatureItem & { example: { overline: string; title: string; owner: string; status: string } };
}

/** Two cards: why the product exists (navy) and what it is trying to make normal (white). */
export function AboutIntro({ why, goal }: AboutIntroProps) {
  return (
    <section className="relative -mt-10 py-10 sm:-mt-14 sm:py-14">
      <Container className="grid gap-5 md:grid-cols-2">
        <Reveal className="flex flex-col gap-3 rounded-lg bg-illus-night p-6 text-on-dark shadow-md sm:p-8 dark:border dark:border-border">
          <h2 className="type-section text-on-dark">{why.title}</h2>
          <p className="type-body text-on-dark/75">{why.text}</p>
          <ol className="mt-4 flex items-start self-end">
            {why.steps.map((step, index) => {
              const last = index === why.steps.length - 1;
              return (
                <li key={step} className="flex flex-col items-center gap-1.5">
                  <span className="flex items-center">
                    <span
                      style={{ animationDelay: `${index * 150}ms` }}
                      className={cn('size-4 animate-node-in rounded-full', last ? 'bg-on-dark' : 'bg-primary')}
                    />
                    {!last && <span aria-hidden="true" className="h-0.5 w-8 bg-primary/60 sm:w-10" />}
                  </span>
                  <span className={cn('type-caption text-on-dark/70', !last && 'pr-8 sm:pr-10')}>{step}</span>
                </li>
              );
            })}
          </ol>
        </Reveal>
        <Reveal delay={100} className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-6 shadow-sm sm:p-8">
          <h2 className="type-section text-fg">{goal.title}</h2>
          <p className="type-body text-fg-muted">{goal.text}</p>
          <div className="mt-4 flex w-full max-w-sm items-end justify-between gap-3 self-end rounded-md border border-border bg-surface-muted p-4 transition-transform duration-300 hover:-translate-y-0.5">
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="type-overline text-fg-muted">{goal.example.overline}</span>
              <span className="type-label text-fg">{goal.example.title}</span>
              <span className="type-caption text-fg-muted">{goal.example.owner}</span>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-pill bg-success-soft px-2.5 py-0.5 type-caption text-success">
              <span aria-hidden="true" className="size-1.5 animate-pulse-dot rounded-full bg-success" />
              {goal.example.status}
            </span>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
