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

/* Public pages (Product, How it works, For universities, Repository, Security, About) */

/** Colour family for icon tiles, chips and bars on the public pages. */
export type Tone = "blue" | "teal" | "violet" | "amber" | "green" | "slate";

/** Card with an icon tile, a title and one or two sentences. */
export interface IconCard {
  title: string;
  text: string;
  icon: IconName;
  tone?: Tone;
}

/** Heading block above a section. */
export interface SectionIntroContent {
  eyebrow?: string;
  title: string;
  text?: string;
}

/** One person or office in the Product hero picture. */
export interface FlowStop {
  label: string;
  caption: string;
  figure: "person" | "document" | "building";
  status: "done" | "now" | "next";
}

/** One step tile in the How it works hero picture. */
export interface JourneyStep {
  label: string;
  icon: IconName;
  tone: "sky" | "teal" | "gold" | "green" | "violet";
}

/** One row of the How it works stage table. */
export interface StageRow {
  title: string;
  text: string;
  owner: string;
  status: string;
  ownerTone: Tone;
  /** Owned outside the institution, e.g. external examination. */
  external?: boolean;
}

export interface StageGroup {
  name: string;
  range: string;
  stages: StageRow[];
}

/** Figure tile in the For universities overview picture. */
export interface OverviewStat {
  label: string;
  value: string;
  alert?: boolean;
  tone: Tone;
}

/** Case row in the For universities overview picture. */
export interface OverviewCase {
  title: string;
  meta: string;
  owner: string;
  stage: string;
  tone: Tone;
}

/** A point around the centre of the institution hub picture. */
export interface HubStop extends HubPoint {
  tone: Tone;
}

/** A labelled step with a colour, e.g. a publication or support-access step. */
export interface ToneStep {
  label: string;
  text: string;
  tone: Tone;
}

/** A coloured chip. */
export interface ToneChip {
  label: string;
  tone: Tone;
}
