import { PATHS } from "@/app/router/paths";
import type {
  FeatureItem,
  HomeJourneyContent,
  HomeStep,
  PageHeroContent,
  RoleCardContent,
} from "@/features/platform/website";
import { BRAND } from "./site";

export const HOME_HERO: PageHeroContent = {
  eyebrow: "Graduate research management",
  title: "Graduate research, from proposal to graduation.",
  text: `${BRAND} gives your university one shared record for every thesis, so students, supervisors, examiners and the Graduate School always know where it stands and what comes next.`,
};

export const HOME_ACTIONS = {
  primary: { label: "Request institutional demo", to: PATHS.website.contact },
  secondary: { label: "Sign in", to: PATHS.auth.signIn },
};

export const HOME_JOURNEY: HomeJourneyContent = {
  title: "The graduate research journey",
  progress: "Step 3 of 5",
  nodes: [
    { step: "01", label: "Supervision", caption: "Work develops", state: "done" },
    { step: "02", label: "Internal review", caption: "Decisions recorded", state: "done" },
    { step: "03", label: "Examination", caption: "External assessment", state: "now" },
    { step: "04", label: "Defense", caption: "Outcome captured", state: "next" },
    { step: "05", label: "Archive", caption: "Record preserved", state: "next" },
  ],
  record: {
    title: "One research record",
    badge: "Auditable",
    items: ["Versions", "Decisions", "Reports", "Defense history", "Repository readiness"],
  },
};

export const HOME_HIGHLIGHTS = [
  "One case record",
  "Role-based access",
  "Every version kept",
  "Full audit history",
  "Data kept per institution",
];

export const HOME_STEPS: { eyebrow: string; title: string; text: string; steps: HomeStep[] } = {
  eyebrow: "How it works",
  title: "One case record follows each thesis to the archive.",
  text: "Every stage keeps its decisions, versions and reports, so nothing is lost between offices.",
  steps: [
    { step: "01", title: "Supervision", text: "Student and supervisors work on drafts and agree the title.", early: true },
    { step: "02", title: "Internal review", text: "Supervisors approve the thesis or return it with comments.", early: true },
    { step: "03", title: "Graduate School check", text: "The submission is validated against the rules.", early: true },
    { step: "04", title: "External examination", text: "An examiner is assigned and submits a report." },
    { step: "05", title: "Defense & corrections", text: "The outcome is recorded and corrections verified." },
    { step: "06", title: "Repository & graduation", text: "The final thesis is archived and the student cleared." },
  ],
};

export const HOME_ROLES: { eyebrow: string; title: string; items: RoleCardContent[] } = {
  eyebrow: "For every role",
  title: "One record. The right view for each person.",
  items: [
    {
      title: "Students",
      icon: "school",
      tone: "teal",
      points: ["See the next step and its deadline", "Submit thesis versions", "Track corrections to sign-off"],
    },
    {
      title: "Supervisors & examiners",
      icon: "clipboardCheck",
      tone: "violet",
      points: ["Review the theses assigned to you", "Approve or return with comments", "Submit examiner reports"],
    },
    {
      title: "Graduate School",
      icon: "building",
      tone: "blue",
      points: ["Validate submissions", "Assign examiners and schedule defenses", "Clear students for graduation"],
    },
    {
      title: "Institution admins",
      icon: "sliders",
      tone: "amber",
      points: ["Set up schools and programmes", "Invite staff and assign roles", "Set supervision and defense rules"],
    },
  ],
};

export const HOME_OUTCOMES: FeatureItem[] = [
  { title: "See what is pending", text: "Due soon, overdue and blocked work stays visible to the people who own it." },
  { title: "Keep the full record", text: "Versions, decisions, reports and defense history stay traceable for years." },
  { title: "Make every handoff clear", text: "Each stage shows who holds the thesis now and what happens next." },
];

export const HOME_SECURITY: { eyebrow: string; title: string; text: string; items: FeatureItem[] } = {
  eyebrow: "Security",
  title: "Each university's records stay its own.",
  text: "Users, academic structure, settings and theses are kept apart for every institution, and access follows each person's role.",
  items: [
    { icon: "shield", title: "Separate data for each institution", text: "No university can see another one's users or records." },
    { icon: "history", title: "Every action recorded", text: "Approvals, changes and sign-ins are kept in an audit history." },
    { icon: "lock", title: "Support access only with approval", text: "Platform support sees institution data only when the institution allows it." },
  ],
};

export const HOME_CTA = {
  title: `Bring your Graduate School onto ${BRAND}.`,
  text: "We set up your institution, schools and programmes, and invite your staff. Students join by invitation.",
};
