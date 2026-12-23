import { StatusBadge } from '@/shared/components/ui';
import { staggerStyle } from '@/shared/utils/stagger';
import type { BannerContent } from '@/features/platform/website/types';
import { Container } from './Container';
import { Reveal } from './Reveal';

/** Navy banner that closes a page with one clear rule or promise. */
export function DarkBanner({ title, text, chips }: BannerContent) {
  return (
    <section className="py-10 sm:py-14">
      <Container>
        <Reveal className="group relative overflow-hidden rounded-lg bg-illus-night p-6 text-on-dark shadow-md sm:p-8 dark:border dark:border-border">
          <div
            aria-hidden="true"
            className="absolute -top-24 -right-16 size-56 rounded-full bg-on-dark/5 transition-transform duration-700 group-hover:scale-110"
          />
          <div className="relative flex flex-col gap-3">
            <h2 className="type-section text-on-dark">{title}</h2>
            <p className="max-w-3xl type-body text-on-dark/70">{text}</p>
            {chips && (
              <div className="stagger mt-3 flex flex-wrap gap-2">
                {chips.map((chip, index) => (
                  <StatusBadge key={chip.label} tone={chip.tone} style={staggerStyle(index)}>
                    {chip.label}
                  </StatusBadge>
                ))}
              </div>
            )}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
