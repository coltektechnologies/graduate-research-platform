import type { FeatureItem } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { Reveal } from '../common/Reveal';

export interface AboutIntroProps {
  why: FeatureItem;
  goal: FeatureItem;
}

/** Two cards: why the product exists (navy) and what it is trying to change (white). */
export function AboutIntro({ why, goal }: AboutIntroProps) {
  return (
    <section className="py-12 sm:py-16">
      <Container className="grid gap-5 md:grid-cols-2">
        <Reveal className="flex flex-col gap-3 rounded-lg bg-brand-navy p-6 text-on-dark shadow-md sm:p-8 dark:border dark:border-border">
          <h2 className="text-section font-semibold text-on-dark">{why.title}</h2>
          <p className="text-body text-on-dark/75">{why.text}</p>
        </Reveal>
        <Reveal delay={100} className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-6 shadow-sm sm:p-8">
          <h2 className="text-section font-semibold text-fg">{goal.title}</h2>
          <p className="text-body text-fg-muted">{goal.text}</p>
        </Reveal>
      </Container>
    </section>
  );
}
