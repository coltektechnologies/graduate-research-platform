import { Icon } from '@/shared/components/icons';
import { staggerStyle } from '@/shared/utils/stagger';
import type { FeatureItem } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { Reveal } from '../common/Reveal';
import { SectionHeading } from '../common/SectionHeading';
import { ContactForm, type ContactFormContent } from './ContactForm';

export interface ContactSectionProps {
  id: string;
  title: string;
  text: string;
  form: ContactFormContent;
  topics: { title: string; items: string[] };
  company: FeatureItem;
}

/** Contact form with two information cards beside it. */
export function ContactSection({ id, title, text, form, topics, company }: ContactSectionProps) {
  return (
    <section id={id} className="scroll-mt-24 py-12 sm:py-16">
      <Container className="flex flex-col gap-8">
        <Reveal>
          <SectionHeading title={title} text={text} />
        </Reveal>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <Reveal className="rounded-lg border border-border bg-surface p-5 shadow-sm sm:p-8">
            <ContactForm content={form} />
          </Reveal>
          <div className="flex flex-col gap-5">
            <Reveal delay={100} className="rounded-lg border border-primary/15 bg-primary-soft p-6">
              <h3 className="type-card-heading text-primary">{topics.title}</h3>
              <ul className="stagger mt-4 flex flex-col gap-2.5">
                {topics.items.map((item, index) => (
                  <li key={item} style={staggerStyle(index)} className="flex items-start gap-2 type-body text-fg-muted">
                    <Icon name="check" size="sm" className="mt-0.5 text-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={180} className="rounded-lg border border-border bg-surface p-6 shadow-xs">
              <h3 className="type-card-heading text-fg">{company.title}</h3>
              <p className="mt-2 type-body text-fg-muted">{company.text}</p>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
