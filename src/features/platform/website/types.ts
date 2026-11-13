import type { IconName } from '@/shared/components/icons';
import type { BadgeTone } from '@/shared/components/ui';

export interface WebsiteLink {
  label: string;
  to: string;
}

export interface LogoContent {
  /** Path to the logo image, e.g. '/logo.svg'. Leave empty to show the placeholder. */
  src: string;
  name: string;
}

export interface FeatureItem {
  title: string;
  text: string;
  icon?: IconName;
}

export interface Chip {
  label: string;
  tone: BadgeTone;
}

export interface FlowStep {
  label: string;
  text: string;
}

export type StageStatus = 'done' | 'current' | 'upcoming';

export interface JourneyStage {
  step: string;
  label: string;
  caption: string;
  owner: string;
  summary: string;
  status: StageStatus;
}

export interface PageHeroContent {
  eyebrow: string;
  title: string;
  text: string;
}

export interface CtaContent {
  title: string;
  text: string;
  action: WebsiteLink;
}

export interface TimelineStage {
  title: string;
  text: string;
  owner: string;
  status: string;
}

export interface HubNode {
  label: string;
  icon: IconName;
}
