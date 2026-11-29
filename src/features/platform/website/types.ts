import type { IconName } from "@/shared/components/icons";
import type { BadgeTone } from "@/shared/components/ui";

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
  /** Optional for title-only cards. */
  text?: string;
  icon?: IconName;
}

export interface Chip {
  label: string;
  tone: BadgeTone;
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

/** One stop on the home page journey map. */
export interface JourneyNode {
  step: string;
  label: string;
  caption: string;
  /** Raised and coloured to show the current stage. */
  highlight?: boolean;
}

/** Illustration accent colours, mapped to tokens in the visuals. */
export type IllustrationTone =
  | "sky"
  | "teal"
  | "gold"
  | "green"
  | "violet"
  | "blue";

/** Simple white shapes drawn inside the journey circles. */
export type JourneyGlyph = "house" | "card" | "document";

export interface IconStep {
  label: string;
  glyph: JourneyGlyph;
  tone: IllustrationTone;
}

/** Small card around the centre of a hub illustration. */
export interface HubPoint {
  title: string;
  caption: string;
}

/** Card with a coloured top edge and a short tag. */
export interface TaggedItem extends FeatureItem {
  tag: string;
}

export interface StepPill {
  label: string;
  tone: BadgeTone;
}

export interface BannerContent {
  title: string;
  text: string;
  chips?: Chip[];
}

export interface QueueRow {
  label: string;
  count: number;
}

export interface SampleRecord {
  title: string;
  meta: string;
  visibility: Chip;
}
