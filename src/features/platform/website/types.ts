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

/** One stop on the home page journey card. */
export interface JourneyNode {
  step: string;
  label: string;
  caption: string;
  /** done: passed, shown with a check. now: the current stage. next: still ahead. */
  state: "done" | "now" | "next";
}

/** The journey card in the home hero. */
export interface HomeJourneyContent {
  title: string;
  /** Short progress label, e.g. "Step 3 of 5". */
  progress: string;
  nodes: JourneyNode[];
  record: { title: string; badge: string; items: string[] };
}

/** One stage in the home page "How it works" row. */
export interface HomeStep {
  step: string;
  title: string;
  text: string;
  /** Early stages get the teal bar, later ones the blue. */
  early?: boolean;
}

/** A role card on the home page. */
export interface RoleCardContent {
  title: string;
  icon: IconName;
  tone: "teal" | "violet" | "blue" | "amber";
  points: string[];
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
