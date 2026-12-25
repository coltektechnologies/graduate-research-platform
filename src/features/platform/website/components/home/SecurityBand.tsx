import { motion } from 'motion/react';
import { Icon } from '@/shared/components/icons';
import type { FeatureItem } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { fadeUp, group, onceInView } from '../motion/presets';
import { SectionIntro } from '../common/SectionIntro';

export interface SecurityBandProps {
  eyebrow: string;
  title: string;
  text: string;
  items: FeatureItem[];
}

/** Navy band explaining how each university's records are kept apart. */
export function SecurityBand({ eyebrow, title, text, items }: SecurityBandProps) {
  return (
    <section className="bg-auth-panel py-16 sm:py-24">
      <Container>
        <motion.div {...onceInView} variants={group(0.1)} className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
          <SectionIntro eyebrow={eyebrow} title={title} text={text} inverse />
          <ul className="flex flex-col gap-6">
            {items.map((item) => (
              <motion.li key={item.title} variants={fadeUp} className="flex gap-4">
                <span aria-hidden="true" className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-auth-panel-card text-brand-teal">
                  <Icon name={item.icon ?? 'shield'} size="md" />
                </span>
                <span className="flex flex-col gap-1">
                  <h3 className="type-card-heading text-on-dark">{item.title}</h3>
                  {item.text && <p className="type-body text-on-dark/70">{item.text}</p>}
                </span>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </Container>
    </section>
  );
}
