import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { buttonClasses } from '@/shared/components/ui';
import type { JourneyStage, PageHeroContent, WebsiteLink } from '@/features/platform/website/types';
import { PageHero } from '../common/PageHero';
import { GraduateJourney } from './GraduateJourney';
import { HighlightStrip } from './HighlightStrip';

export interface HomeHeroProps {
  content: PageHeroContent;
  primaryAction: WebsiteLink;
  secondaryAction: WebsiteLink;
  journey: { title: string; recordLabel: string; stages: JourneyStage[] };
  highlights: string[];
}

/** Home page hero: message on the left, the graduate journey on the right. */
export function HomeHero({ content, primaryAction, secondaryAction, journey, highlights }: HomeHeroProps) {
  return (
    <PageHero
      panel
      content={content}
      actions={
        <>
          <Link to={primaryAction.to} className={buttonClasses({ variant: 'primary', size: 'lg', className: 'group' })}>
            {primaryAction.label}
            <Icon name="arrowRight" size="md" className="transition-transform group-hover:translate-x-1" />
          </Link>
          <Link to={secondaryAction.to} className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
            {secondaryAction.label}
          </Link>
        </>
      }
      visual={<GraduateJourney title={journey.title} recordLabel={journey.recordLabel} stages={journey.stages} />}
      footer={<HighlightStrip items={highlights} />}
    />
  );
}
