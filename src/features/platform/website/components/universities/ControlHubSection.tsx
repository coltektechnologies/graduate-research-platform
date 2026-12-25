import type { HubStop, SectionIntroContent } from '@/features/platform/website/types';
import { RevealSection } from '../common/RevealSection';
import { SectionIntro } from '../common/SectionIntro';
import { HubDiagram } from '../visuals/HubDiagram';

/** Intro on the left, the institution hub picture on the right. */
export function ControlHubSection({ intro, centre, points }: { intro: SectionIntroContent; centre: string; points: HubStop[] }) {
  return (
    <RevealSection className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
      <SectionIntro {...intro} />
      <HubDiagram centre={centre} points={points} />
    </RevealSection>
  );
}
