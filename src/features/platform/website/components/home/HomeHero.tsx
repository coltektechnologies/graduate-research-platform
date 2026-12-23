import { Link } from 'react-router-dom';
import { buttonClasses } from '@/shared/components/ui';
import type { JourneyNode, PageHeroContent, WebsiteLink } from '@/features/platform/website/types';
import { PageHero } from '../common/PageHero';
import { JourneyMap } from '../visuals/JourneyMap';
import { HighlightStrip } from './HighlightStrip';

export interface HomeHeroProps {
  content: PageHeroContent;
  primaryAction: WebsiteLink;
  secondaryAction: WebsiteLink;
  journey: { title: string; nodes: JourneyNode[]; record: { title: string; text: string; badge: string } };
  highlights: string[];
}

/** Home page hero: message on the left, the graduate journey on the right. */
export function HomeHero({ content, primaryAction, secondaryAction, journey, highlights }: HomeHeroProps) {
  return (
    <PageHero
      content={content}
      actions={
        <>
          <Link
            to={primaryAction.to}
            className={buttonClasses({ variant: 'primary', size: 'lg', className: 'transition-transform hover:-translate-y-0.5' })}
          >
            {primaryAction.label}
          </Link>
          <Link to={secondaryAction.to} className={buttonClasses({ variant: 'secondary', size: 'lg', className: 'sm:min-w-28' })}>
            {secondaryAction.label}
          </Link>
        </>
      }
      visual={<JourneyMap {...journey} />}
      footer={<HighlightStrip items={highlights} />}
    />
  );
}
