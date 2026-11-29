import { PATHS } from "@/app/router/paths";
import type {
  BannerContent,
  FeatureItem,
  JourneyNode,
  PageHeroContent,
  StepPill,
} from "@/features/platform/website";
import { BRAND } from "./site";

export const HOME_HERO: PageHeroContent = {
  eyebrow: "Graduate research, clearly managed",
  title: "One accountable journey. From supervision to archive.",
  text: `${BRAND} gives universities one structured operating layer for graduate research keeping students, supervisors, examiners and Graduate School teams aligned around the same case record.`,
};

export const HOME_ACTIONS = {
  primary: { label: "Request institutional demo", to: PATHS.website.contact },
  secondary: { label: "Sign in", to: PATHS.auth.signIn },
};

export const HOME_JOURNEY: {
  title: string;
  nodes: JourneyNode[];
  record: { title: string; text: string; badge: string };
} = {
  title: "The graduate research journey",
  nodes: [
    { step: "01", label: "Supervision", caption: "Work develops" },
    { step: "02", label: "Internal review", caption: "Decisions recorded" },
    {
      step: "03",
      label: "Examination",
      caption: "External assessment",
      highlight: true,
    },
    { step: "04", label: "Defense", caption: "Outcome captured" },
    { step: "05", label: "Archive", caption: "Record preserved" },
  ],
  record: {
    title: "One research record",
    text: "Versions · decisions · reports · defense history · repository readiness",
    badge: "Auditable",
  },
};

export const HOME_HIGHLIGHTS = [
  "One case record",
  "Role-scoped work",
  "Version integrity",
  "Complete audit history",
  "Institution-separated data",
];

export const HOME_OUTCOMES: { title: string; items: FeatureItem[] } = {
  title: "Designed around the outcomes universities care about.",
  items: [
    {
      title: "See what is pending",
      text: "Due soon, overdue and blocked work stay visible.",
    },
    {
      title: "Preserve the full record",
      text: "Versions, decisions, reports and defense history remain traceable.",
    },
    {
      title: "Make handoffs accountable",
      text: "Every stage shows the current owner and the next expected action.",
    },
  ],
};

export const HOME_ARCHIVE_FLOW: {
  title: string;
  text: string;
  steps: StepPill[];
  action: { label: string; to: string };
} = {
  title: "From supervision to institutional archive",
  text: "A single research case moves through submission, internal review, Graduate School processing, external examination, corrections, defense and repository processing without losing its history.",
  steps: [
    { label: "Internal review", tone: "info" },
    { label: "Graduate School", tone: "info" },
    { label: "Examination", tone: "info" },
    { label: "Defense", tone: "info" },
    { label: "Repository", tone: "info" },
  ],
  action: { label: "See how it works", to: PATHS.website.howItWorks },
};

export const HOME_ROLES: { title: string; items: FeatureItem[] } = {
  title: "One product, different responsibilities.",
  items: [
    { title: "Students", text: "Know what comes next." },
    { title: "Supervisors & examiners", text: "Review assigned work." },
    { title: "Graduate School", text: "Operate the queues." },
    { title: "Institution admins", text: "Configure and govern." },
  ],
};

export const HOME_BOUNDARIES: BannerContent = {
  title: "Institutional workflows without blurred boundaries.",
  text: "Each institution keeps its own users, academic structure, configuration and records. Access remains role- and scope-controlled.",
  chips: [
    { label: "Tenant isolated", tone: "success" },
    { label: "Audit always on", tone: "neutral" },
    { label: "Scoped support access", tone: "info" },
  ],
};
