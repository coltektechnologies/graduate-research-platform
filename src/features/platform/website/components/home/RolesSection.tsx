import { motion } from 'motion/react';
import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import type { RoleCardContent } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { fadeUp, group, hoverLift, onceInView } from '../motion/presets';
import { SectionIntro } from '../common/SectionIntro';

const TONES: Record<RoleCardContent['tone'], string> = {
  teal: 'bg-accent-soft text-accent',
  violet: 'bg-violet-soft text-primary',
  blue: 'bg-info-soft text-info',
  amber: 'bg-warning-soft text-warning',
};

export interface RolesSectionProps {
  eyebrow: string;
  title: string;
  items: RoleCardContent[];
}

/** One card per kind of user, each listing what that person does in Gale. */
export function RolesSection({ eyebrow, title, items }: RolesSectionProps) {
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <motion.div {...onceInView} variants={group(0.08)} className="flex flex-col gap-12">
          <SectionIntro eyebrow={eyebrow} title={title} />
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {items.map((role) => (
              <motion.li
                key={role.title}
                variants={fadeUp}
                {...hoverLift}
                className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <span aria-hidden="true" className={cn('inline-flex size-11 items-center justify-center rounded-md', TONES[role.tone])}>
                  <Icon name={role.icon} size="md" />
                </span>
                <h3 className="type-card-heading text-fg">{role.title}</h3>
                <ul className="flex flex-col gap-2.5">
                  {role.points.map((point) => (
                    <li key={point} className="flex gap-2 type-body text-fg-muted">
                      <Icon name="check" size="sm" className="mt-1 shrink-0 text-accent" />
                      {point}
                    </li>
                  ))}
                </ul>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </Container>
    </section>
  );
}
