import { motion } from 'motion/react';
import { Icon } from '@/shared/components/icons';
import type { FeatureItem, SectionIntroContent } from '@/features/platform/website/types';
import { RevealSection } from '../common/RevealSection';
import { SectionIntro } from '../common/SectionIntro';
import { fadeUp } from '../motion/presets';
import { ContactForm, type ContactFormContent } from './ContactForm';

export interface ContactSectionProps {
  id: string;
  intro: SectionIntroContent;
  form: ContactFormContent;
  topics: { title: string; items: string[] };
  company: FeatureItem;
}

/** Enquiry form on the right; on the left, the intro, the topics we cover and who makes Gale. */
export function ContactSection({ id, intro, form, topics, company }: ContactSectionProps) {
  return (
    <RevealSection id={id} tone="surface" className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
      <div className="flex flex-col gap-8">
        <SectionIntro {...intro} />
        <motion.div variants={fadeUp} className="flex flex-col gap-3">
          <h3 className="type-card-heading text-fg">{topics.title}</h3>
          <ul className="flex flex-col gap-2.5">
            {topics.items.map((item) => (
              <li key={item} className="flex items-center gap-2.5 type-body text-fg-muted">
                <span aria-hidden="true" className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <Icon name="check" size="sm" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </motion.div>
        <motion.div variants={fadeUp} className="flex flex-col gap-2 rounded-lg bg-auth-panel p-6 text-on-dark">
          <h3 className="type-card-heading text-on-dark">{company.title}</h3>
          <p className="type-body text-on-dark/75">{company.text}</p>
        </motion.div>
      </div>
      <motion.div variants={fadeUp} className="h-fit rounded-xl border border-border bg-app p-6 sm:p-8">
        <ContactForm content={form} />
      </motion.div>
    </RevealSection>
  );
}
