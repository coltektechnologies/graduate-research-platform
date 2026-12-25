import { motion } from 'motion/react';
import type { FeatureItem } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { fadeUp, group, onceInView } from '../motion/presets';

/** Three outcomes, numbered, separated by thin rules. */
export function OutcomesSection({ items }: { items: FeatureItem[] }) {
  return (
    <section className="pb-16 sm:pb-24">
      <Container>
        <motion.ol {...onceInView} variants={group(0.1)} className="grid gap-8 border-t border-border pt-12 md:grid-cols-3 md:gap-10">
          {items.map((item, index) => (
            <motion.li key={item.title} variants={fadeUp} className="flex flex-col gap-2">
              <span className="text-3xl font-semibold text-primary">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="type-card-heading text-fg">{item.title}</h3>
              {item.text && <p className="type-body text-fg-muted">{item.text}</p>}
            </motion.li>
          ))}
        </motion.ol>
      </Container>
    </section>
  );
}
