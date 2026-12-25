import { PATHS } from "@/app/router/paths";
import type {
  ContactFormContent,
  CtaContent,
  FeatureItem,
  FlowStop,
  HubPoint,
  HubStop,
  IconCard,
  JourneyStep,
  OverviewCase,
  OverviewStat,
  PageHeroContent,
  SectionIntroContent,
  StageGroup,
  TaggedItem,
  ToneChip,
  ToneStep,
} from "@/features/platform/website";
import { BRAND } from "./site";

const DEMO = { label: "Request institutional demo", to: PATHS.website.contact };

/* Product */
export const PRODUCT = {
  hero: {
    eyebrow: "Product",
    title: "One operating system for the graduate research journey.",
    text: `${BRAND} connects the records, actions and decisions that usually live across email, spreadsheets and disconnected documents.`,
  } satisfies PageHeroContent,
  actions: { primary: DEMO, secondary: { label: "See how it works", to: PATHS.website.howItWorks } },
  flow: {
    title: "One case, many handoffs",
    stops: [
      { label: "Student", caption: "Submits the thesis", figure: "person", status: "done" },
      { label: "Supervisor", caption: "Reviews and approves", figure: "person", status: "done" },
      { label: "Graduate School", caption: "Validates and dispatches", figure: "document", status: "now" },
      { label: "Repository", caption: "Archives the record", figure: "building", status: "next" },
    ] satisfies FlowStop[],
  },
  featuresIntro: {
    eyebrow: "What's inside",
    title: "Six building blocks, one shared case record.",
  } satisfies SectionIntroContent,
  features: [
    { icon: "researchCases", tone: "blue", title: "Research case management", text: "A persistent case record for stages, action owners, next expected actions, timing and history." },
    { icon: "layers", tone: "teal", title: "Versioned thesis submissions", text: "Working drafts stay separate. Formal submissions become immutable workflow versions." },
    { icon: "clipboardCheck", tone: "violet", title: "Reviews & correction cycles", text: "Internal reviews and corrections remain linked to exact versions and review cycles." },
    { icon: "building", tone: "blue", title: "Graduate School operations", text: "Queues surface validation, dispatch, examiner reports, overdue work, defense and archival readiness." },
    { icon: "calendar", tone: "amber", title: "Defense & post-defense", text: "Scheduling, attempts, outcomes and correction stages remain distinct and traceable." },
    { icon: "library", tone: "teal", title: "Repository processing", text: "Approved work moves through metadata, visibility, embargo and publication readiness separately from academic approval." },
  ] satisfies IconCard[],
  handoff: {
    intro: {
      eyebrow: "Every handoff",
      title: `What ${BRAND} protects at every handoff`,
      text: "The product is less about another dashboard and more about keeping the academic record intact as responsibility moves from one person or office to the next.",
    } satisfies SectionIntroContent,
    items: [
      { tag: "Records", title: "Version integrity", text: "Formal submissions are never silently overwritten; every report and decision points to its version." },
      { tag: "Owners", title: "Actor accountability", text: "Every stage shows who owns the next step, what is expected and when it is due." },
      { tag: "History", title: "Institutional memory", text: "Corrections, defense outcomes and repository decisions remain part of one case history." },
    ] satisfies TaggedItem[],
  },
  cta: {
    title: "See how the full workflow fits together.",
    text: "The product page explains the building blocks. The workflow page shows how those blocks move a real research case from supervision to archive.",
    action: { label: "How it works", to: PATHS.website.howItWorks },
  } satisfies CtaContent,
};

/* How it works */
export const HOW_IT_WORKS = {
  hero: {
    eyebrow: "How it works",
    title: "A graduate research case should never disappear between people.",
    text: `${BRAND} keeps each handoff explicit: who owns the next action, what changed, and what the workflow is waiting for.`,
  } satisfies PageHeroContent,
  journey: {
    title: "One continuous research journey",
    text: "Every decision stays connected to the same case history.",
    steps: [
      { label: "Submit", icon: "upload", tone: "sky" },
      { label: "Review", icon: "clipboardCheck", tone: "teal" },
      { label: "Examine", icon: "fileSearch", tone: "gold" },
      { label: "Defend", icon: "school", tone: "green" },
      { label: "Archive", icon: "library", tone: "violet" },
    ] satisfies JourneyStep[],
  },
  table: {
    intro: {
      eyebrow: "The stages",
      title: "Eight stages. One clear owner at each.",
      text: "Each stage names who holds the case and what the workflow is waiting for, so a thesis never sits with no one responsible.",
    } satisfies SectionIntroContent,
    columns: { stage: "Stage", happens: "What happens", owner: "Owns the next action", status: "Status" },
    externalNote: "Outside the institution",
    groups: [
      {
        name: "In the department",
        range: "Stages 1–3",
        stages: [
          { title: "Supervision", text: "Working drafts develop privately with supervisors.", owner: "Student + Supervisor", status: "Working stage", ownerTone: "blue" },
          { title: "Formal submission", text: "A formal thesis version is locked for review.", owner: "Student", status: "Submission", ownerTone: "blue" },
          { title: "Internal review", text: "Supervisor decisions are recorded against the exact version.", owner: "Internal supervisors", status: "Review cycle", ownerTone: "blue" },
        ],
      },
      {
        name: "Graduate School and examination",
        range: "Stages 4–6",
        stages: [
          { title: "Graduate School", text: "Eligibility, documents and examiner nominations are checked.", owner: "Graduate School", status: "Validation & dispatch", ownerTone: "teal" },
          { title: "External examination", text: "Scoped examiner access, assessments and reports are captured.", owner: "External examiner", status: "Independent assessment", ownerTone: "amber", external: true },
          { title: "Corrections", text: "Required corrections become a new formal version for review.", owner: "Student + Supervisor", status: "Correction cycle", ownerTone: "blue" },
        ],
      },
      {
        name: "Completion",
        range: "Stages 7–8",
        stages: [
          { title: "Defense", text: "Scheduling, attempts and outcomes are recorded.", owner: "Defense panel", status: "Outcome recorded", ownerTone: "violet" },
          { title: "Final approval & repository", text: "Academic completion is confirmed before repository processing begins.", owner: "Graduate School + Repository", status: "Completion & archive", ownerTone: "teal" },
        ],
      },
    ] satisfies StageGroup[],
  },
  rule: {
    intro: { eyebrow: "The rule beneath every step", title: "Every screen answers four questions." } satisfies SectionIntroContent,
    questions: ["What is this case?", "Who is responsible now?", "What should happen next?", "What has already happened?"],
  },
  cta: {
    title: "Walk through your own process with us.",
    text: "An institutional demo follows one research case through your stages, owners and rules.",
    action: DEMO,
  } satisfies CtaContent,
};

/* For universities */
export const UNIVERSITIES = {
  hero: {
    eyebrow: "For universities",
    title: "Graduate research operations need more than a document repository.",
    text: `${BRAND} gives Graduate Schools and university administrators the operational visibility, configurable structure and preserved records needed to run the process institution-wide.`,
  } satisfies PageHeroContent,
  overview: {
    title: "Graduate School · Overview",
    note: "Example figures",
    stats: [
      { label: "Active cases", value: "148", tone: "blue" },
      { label: "Due this week", value: "12", tone: "teal" },
      { label: "Overdue", value: "7", tone: "amber", alert: true },
    ] satisfies OverviewStat[],
    listTitle: "Cases needing action",
    cases: [
      { title: "Solar microgrid reliability in rural districts", meta: "PhD Renewable Energy", owner: "External examiner", stage: "Examination", tone: "amber" },
      { title: "Speech recognition for low-resource Ghanaian languages", meta: "MPhil Computer Science", owner: "Graduate School", stage: "Validation", tone: "blue" },
      { title: "Adaptive irrigation scheduling for smallholder farms", meta: "MPhil Agricultural Engineering", owner: "Defense panel", stage: "Defense", tone: "green" },
    ] satisfies OverviewCase[],
  },
  hub: {
    intro: {
      eyebrow: "Institutional control",
      title: "Institutional control, without workflow fragmentation.",
      text: "People, policy, process and records sit in one place your university owns, instead of across inboxes and spreadsheets.",
    } satisfies SectionIntroContent,
    centre: "Your university",
    points: [
      { title: "People", caption: "Roles & workload", tone: "blue" },
      { title: "Policy", caption: "Institution rules", tone: "teal" },
      { title: "Process", caption: "Queues & decisions", tone: "amber" },
      { title: "Records", caption: "Audit & archive", tone: "violet" },
    ] satisfies HubStop[],
  },
  features: {
    intro: { eyebrow: "What changes", title: "What changes for the institution" } satisfies SectionIntroContent,
    items: [
      { icon: "list", title: "Operational queues", text: "See pending, due soon, overdue and blocked cases by workflow stage." },
      { icon: "building", title: "Institution-owned structure", text: "Model programmes, departments, academic years and approved staff assignments." },
      { icon: "users", title: "Supervisor & examiner directories", text: "Keep supervisors and examiners identifiable while keeping institution membership and scope explicit." },
      { icon: "calendar", title: "Defense administration", text: "Schedule sessions, panels and attempts, and record outcomes without losing correction history." },
      { icon: "shield", title: "Audit & governance", text: "Keep role, workflow and high-impact administrative actions attributable." },
      { icon: "library", title: "Institutional repository", text: "Publish approved research under clear visibility and embargo policies." },
    ] satisfies IconCard[],
  },
  control: {
    title: "University control stays visible.",
    text: "Each institution owns its users, academic structure, configuration, workflow rules and data. Platform support exists to help, not to quietly replace institutional authority.",
    chips: [
      { label: "Tenant isolated", tone: "green" },
      { label: "Scoped authority", tone: "blue" },
      { label: "Approval-based changes", tone: "amber" },
    ] satisfies ToneChip[],
    plane: {
      title: "Institution control plane",
      text: "One tenant · scoped authority · full audit trail",
      areas: [
        { title: "Identity", caption: "Users & roles" },
        { title: "Academic", caption: "Structure & years" },
        { title: "Workflow", caption: "Rules & queues" },
        { title: "Records", caption: "Repository & audit" },
      ] satisfies HubPoint[],
      footnote: "Configuration changes remain attributable.",
    },
  },
  cta: {
    title: `See ${BRAND} against your institution's real process.`,
    text: "An institutional demo can focus on your Graduate School queues, academic structure, defense process, examiner coordination and repository policy.",
    action: DEMO,
  } satisfies CtaContent,
};

/* Repository */
export const REPOSITORY = {
  hero: {
    eyebrow: "Repository",
    title: "Turn completed research into a discoverable institutional record.",
    text: "Repository processing begins after academic approval and handles metadata, visibility, embargo and publication readiness without reopening the academic workflow.",
  } satisfies PageHeroContent,
  visual: {
    title: "Research that remains discoverable",
    caption: "Search metadata, programme, year and visibility",
    label: "A shelf of archived theses, with a magnifying glass over one record",
  },
  metadata: {
    intro: {
      eyebrow: "Discoverable",
      title: "Searchable metadata, controlled visibility.",
      text: "Each archived thesis carries the details people search by, and the visibility your policy allows.",
    } satisfies SectionIntroContent,
    items: ["Student & thesis title", "Programme & department", "Completion year", "Supervisors", "Keywords / research area", "Visibility / embargo status"],
  },
  policy: {
    intro: {
      eyebrow: "Publication policy",
      title: "Publication is a policy decision, not an automatic side effect.",
      text: "Institutions can distinguish public, institution-only, restricted and embargoed records. Embargoed full text remains unavailable until the release date, while approved metadata can still be discoverable when policy allows.",
    } satisfies SectionIntroContent,
    steps: [
      { label: "Approved", text: "Academic completion is confirmed by the Graduate School.", tone: "green" },
      { label: "Metadata ready", text: "Title, programme, year, supervisors and keywords are checked.", tone: "blue" },
      { label: "Embargo", text: "Full text stays closed until the release date, when policy requires it.", tone: "amber" },
      { label: "Published", text: "The record is visible at the level the institution chose.", tone: "slate" },
    ] satisfies ToneStep[],
  },
  integrity: {
    intro: { eyebrow: "Integrity", title: "Archival integrity stays intact." } satisfies SectionIntroContent,
    items: [
      { icon: "badgeCheck", title: "Final approved thesis", text: "The approved version is the one archived." },
      { icon: "layers", title: "Controlled repository copy", text: "A new archival copy only with a proper version trail." },
      { icon: "eyeOff", title: "Withdrawn records", text: "Removed from public discovery without deleting history." },
      { icon: "history", title: "Auditable releases", text: "Publication, embargo and visibility decisions stay attributable." },
    ] satisfies IconCard[],
  },
};

/* Security */
export const SECURITY = {
  hero: {
    eyebrow: "Security principles",
    title: "Institutional boundaries should remain obvious even during support.",
    text: `${BRAND} separates identity, institution membership, role context, support ownership and temporary tenant-data access instead of collapsing them into one broad permission.`,
  } satisfies PageHeroContent,
  shield: [
    ["Tenant", "isolation"],
    ["Role & scope", "control"],
    ["Audit", "history"],
    ["Support", "access"],
  ] satisfies [string, string][],
  principlesIntro: { eyebrow: "Principles", title: "Six rules the platform keeps." } satisfies SectionIntroContent,
  principles: [
    { icon: "building", title: "Tenant isolation", text: "Each institution has separate users, structure, configuration and records." },
    { icon: "userCog", title: "Role & scope control", text: "Permissions are evaluated in the active institutional context." },
    { icon: "history", title: "Immutable history", text: "Major actions, decisions and administrative changes stay attributable." },
    { icon: "userX", title: "No support impersonation", text: "Platform support acts under its own identity, never as another user." },
    { icon: "timer", title: "Temporary support access", text: "Institution-approved access is time-limited, scoped and recorded." },
    { icon: "view", title: "Read-only operations role", text: "Operations staff see platform health and aggregate metrics, not private research records." },
  ] satisfies IconCard[],
  access: {
    intro: {
      eyebrow: "Support access",
      title: "Support escalation is not tenant data authorization.",
      text: "A technical ticket may be escalated inside platform support without exposing private tenant data. If deeper tenant-data access is needed, the request must name the reason, scope and duration, and the institution must explicitly approve it.",
    } satisfies SectionIntroContent,
    steps: [
      { label: "Request with reason", text: "Support names the reason, the scope of data and how long access is needed.", tone: "blue" },
      { label: "Institution approves", text: "An authorised person at the university says yes or no. Nothing opens without it.", tone: "green" },
      { label: "Time-limited & logged", text: "Access closes on its own when the time runs out, and every action is recorded.", tone: "amber" },
    ] satisfies ToneStep[],
  },
  cta: {
    title: "Need a deeper institutional security discussion?",
    text: "Security reviews can cover tenancy, support access, storage, audit, operational monitoring and repository visibility requirements.",
    action: { label: `Contact ${BRAND}`, to: PATHS.website.contact },
  } satisfies CtaContent,
};

/* About & contact */
export const ABOUT = {
  hero: {
    eyebrow: "About & contact",
    title: "Graduate research management built around accountable institutional workflows.",
    text: `${BRAND} is a COLTEK Technologies product focused on helping universities coordinate the full journey around graduate research from active supervision through final institutional archive.`,
  } satisfies PageHeroContent,
  talk: { label: "Talk to us", to: PATHS.website.contact },
  mission: {
    overline: `Why ${BRAND} exists`,
    statement: "Graduate research should move through people and institutions without losing context, ownership or history.",
    steps: [
      { label: "Student", icon: "school" },
      { label: "Supervisor", icon: "user" },
      { label: "Graduate School", icon: "building" },
      { label: "Examiner", icon: "fileSearch" },
      { label: "Archive", icon: "library" },
    ] as const,
  },
  why: {
    title: "The problem is rarely missing documents.",
    text: "Graduate research involves students, supervisors, departments, Graduate School teams, external examiners and repository staff. The problem is rarely the absence of documents; it is the loss of visibility and accountability between handoffs.",
    steps: ["Draft", "Review", "Decide", "Archive"],
  },
  goal: {
    title: "What the product is trying to make normal",
    text: "A university should always be able to see the current stage of a case, who owns the next action, what is blocked, which version is current and which record is ready for archive.",
    example: {
      overline: "Current stage",
      title: "Examiner assignment",
      owner: "Owner: Graduate School",
      status: "On track",
    },
  },
  contact: {
    id: "contact",
    intro: {
      eyebrow: "Contact",
      title: "Talk to us about your institution.",
      text: "Use this enquiry form for institutional demos, product discussions, pilots or security/governance questions.",
    } satisfies SectionIntroContent,
    form: {
      roles: [
        { value: "graduate-school", label: "Graduate School" },
        { value: "faculty", label: "Faculty or department" },
        { value: "it", label: "IT or data protection" },
        { value: "library", label: "Library or repository" },
        { value: "other", label: "Other" },
      ],
      submitLabel: "Send enquiry",
      successTitle: "Enquiry sent",
      successText:
        "Thank you. Our team will contact you within two working days.",
      errorTitle: "Please check the highlighted fields",
      failedTitle: "Your enquiry wasn't sent",
      failedText: "Please try again in a moment.",
      networkText: "We couldn't reach the mail service. Check your connection and try again.",
      unavailableText: "The enquiry form isn't connected yet. Please try again later.",
    } satisfies ContactFormContent,
    topics: {
      title: "Institutional conversations",
      items: [
        "Graduate School queues",
        "External examinations",
        "Defense operations",
        "Repository policy",
        "Tenant isolation & support access",
      ],
    },
    company: {
      title: "A COLTEK Technologies product",
      text: `${BRAND} is designed as a multi-institution product while preserving institution-level ownership, configuration and workflow boundaries.`,
    } satisfies FeatureItem,
  },
};
