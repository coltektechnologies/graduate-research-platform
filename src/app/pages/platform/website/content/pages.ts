import { PATHS } from "@/app/router/paths";
import type {
  BannerContent,
  Chip,
  ContactFormContent,
  CtaContent,
  FeatureItem,
  HubPoint,
  QueueRow,
  SampleRecord,
  IconStep,
  PageHeroContent,
  StepPill,
  TaggedItem,
  TimelineStage,
} from "@/features/platform/website";
import { BRAND } from "./site";

const DEMO_CTA: CtaContent["action"] = {
  label: "Request institutional demo",
  to: String(PATHS.website.contact),
};

/* Product */
export const PRODUCT = {
  hero: {
    eyebrow: "Product",
    title: "One operating system for the graduate research journey.",
    text: `${BRAND} connects the records, actions and decisions that usually live across email, spreadsheets and disconnected documents.`,
  } satisfies PageHeroContent,
  people: ["Student", "Supervisor", "Graduate School", "Repository"] as [
    string,
    string,
    string,
    string,
  ],
  features: [
    {
      title: "Research case management",
      text: "A persistent case record for stages, action owners, next expected actions, timing and history.",
    },
    {
      title: "Versioned thesis submissions",
      text: "Working drafts stay separate. Formal submissions become immutable workflow versions.",
    },
    {
      title: "Reviews & correction cycles",
      text: "Internal reviews and corrections remain linked to exact versions and review cycles.",
    },
    {
      title: "Graduate School operations",
      text: "Queues surface validation, dispatch, examiner reports, overdue work, defense and archival readiness.",
    },
    {
      title: "Defense & post-defense",
      text: "Scheduling, attempts, outcomes and correction stages remain distinct and traceable.",
    },
    {
      title: "Repository processing",
      text: "Approved work moves through metadata, visibility, embargo and publication readiness separately from academic approval.",
    },
  ] satisfies FeatureItem[],
  handoff: {
    title: `What ${BRAND} protects at every handoff`,
    text: "The product is less about another dashboard and more about keeping the academic record intact as responsibility moves from one person or office to the next.",
    items: [
      {
        tag: "Records",
        title: "Version integrity",
        text: "Formal submissions are never silently overwritten; every report and decision points to its version.",
      },
      {
        tag: "Owners",
        title: "Actor accountability",
        text: "Every stage shows who owns the next step, what is expected and when it is due.",
      },
      {
        tag: "History",
        title: "Institutional memory",
        text: "Corrections, defense outcomes and repository decisions remain part of one case history.",
      },
    ] satisfies TaggedItem[],
    closing: {
      overline: "One case, many handoffs",
      title: "Nothing important gets lost between stages.",
      stops: 5,
    },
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
      { label: "Submit", glyph: "house", tone: "sky" },
      { label: "Review", glyph: "card", tone: "teal" },
      { label: "Examine", glyph: "document", tone: "gold" },
      { label: "Defend", glyph: "house", tone: "green" },
      { label: "Archive", glyph: "document", tone: "violet" },
    ] satisfies IconStep[],
  },
  ownerNote: "Owns the next action at this stage",
  /** External examination is owned outside the institution. */
  externalIndex: 4,
  stages: [
    {
      title: "Supervision",
      text: "Working drafts develop privately with supervisors.",
      owner: "Student + Supervisor",
      status: "Working stage",
    },
    {
      title: "Formal submission",
      text: "A formal thesis version is locked for review.",
      owner: "Student",
      status: "Submission",
    },
    {
      title: "Internal review",
      text: "Supervisor decisions are recorded against the exact version.",
      owner: "Internal supervisors",
      status: "Review cycle",
    },
    {
      title: "Graduate School",
      text: "Eligibility, documents and examiner nominations are checked.",
      owner: "Graduate School",
      status: "Validation & dispatch",
    },
    {
      title: "External examination",
      text: "Scoped examiner access, assessments and reports are captured.",
      owner: "External examiner",
      status: "Independent assessment",
    },
    {
      title: "Corrections",
      text: "Required corrections become a new formal version for review.",
      owner: "Student + Supervisor",
      status: "Correction cycle",
    },
    {
      title: "Defense",
      text: "Scheduling, attempts and outcomes are recorded.",
      owner: "Defense panel",
      status: "Outcome recorded",
    },
    {
      title: "Final approval & repository",
      text: "Academic completion is confirmed before repository processing begins.",
      owner: "Graduate School + Repository",
      status: "Completion & archive",
    },
  ] satisfies TimelineStage[],
  rule: {
    title: "The rule beneath every step",
    text: "Every screen should answer four questions: what is this case, who is responsible now, what should happen next, and what has already happened?",
  } satisfies BannerContent,
};

/* For universities */
export const UNIVERSITIES = {
  hero: {
    eyebrow: "For universities",
    title: "Graduate research operations need more than a document repository.",
    text: `${BRAND} gives Graduate Schools and university administrators the operational visibility, configurable structure and preserved records needed to run the process institution-wide.`,
  } satisfies PageHeroContent,
  hub: {
    title: ["Institutional control, without workflow", "fragmentation"],
    centre: "Your university",
    points: [
      { title: "People", caption: "roles & workload" },
      { title: "Policy", caption: "institution rules" },
      { title: "Process", caption: "queues & decisions" },
      { title: "Records", caption: "audit & archive" },
    ] satisfies HubPoint[],
  },
  queues: {
    title: "Graduate School queues",
    rows: [
      { label: "Pending validation", count: 6 },
      { label: "Overdue reviews", count: 7 },
      { label: "External reports", count: 9 },
      { label: "Defense scheduling", count: 11 },
      { label: "Repository readiness", count: 4 },
    ] satisfies QueueRow[],
  },
  features: [
    {
      title: "Operational queues",
      text: "See pending, due soon, overdue and blocked cases by workflow stage.",
    },
    {
      title: "Institution-owned structure",
      text: "Model programmes, departments, academic years and approved staff assignments.",
    },
    {
      title: "Supervisor & examiner directories",
      text: "Keep supervisors and examiners identifiable while keeping institution membership and scope explicit.",
    },
    {
      title: "Defense administration",
      text: "Schedule sessions, panels and attempts, and record outcomes without losing correction history.",
    },
    {
      title: "Audit & governance",
      text: "Keep role, workflow and high-impact administrative actions attributable.",
    },
    {
      title: "Institutional repository",
      text: "Publish approved research under clear visibility and embargo policies.",
    },
  ] satisfies FeatureItem[],
  panel: {
    title: "University control stays visible.",
    text: "Each institution owns its users, academic structure, configuration, workflow rules and data. Platform support exists to help, not to quietly replace institutional authority.",
    chips: [
      { label: "Tenant isolated", tone: "success" },
      { label: "Scoped authority", tone: "info" },
      { label: "Approval-based changes", tone: "warning" },
    ] satisfies Chip[],
  },
  controlPlane: {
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
  cta: {
    title: `See ${BRAND} against your institution's real process.`,
    text: "An institutional demo can focus on your Graduate School queues, academic structure, defense process, examiner coordination and repository policy.",
    action: DEMO_CTA,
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
  },
  search: {
    title: "Search institutional research",
    placeholder: "Search title, student or keyword",
    emptyText: "No records match this search.",
    records: [
      {
        title: "Adaptive irrigation scheduling for smallholder farms",
        meta: "MPhil Agricultural Engineering · 2026",
        visibility: { label: "Public", tone: "success" },
      },
      {
        title: "Speech recognition for low-resource Ghanaian languages",
        meta: "MPhil Computer Science · 2026",
        visibility: { label: "Embargo", tone: "warning" },
      },
      {
        title: "Solar microgrid reliability in rural districts",
        meta: "PhD Renewable Energy · 2025",
        visibility: { label: "Institution", tone: "info" },
      },
    ] satisfies SampleRecord[],
  },
  metadata: [
    { title: "Student & thesis title" },
    { title: "Programme & department" },
    { title: "Completion year" },
    { title: "Supervisors" },
    { title: "Keywords / research area" },
    { title: "Visibility / embargo status" },
  ] satisfies FeatureItem[],
  panel: {
    title: "Publication is a policy decision, not an automatic side effect.",
    text: "Institutions can distinguish public, institution-only, restricted and embargoed records. Embargoed full text remains unavailable until the release date, while approved metadata can still be discoverable when policy allows.",
    steps: [
      { label: "Approved", tone: "success" },
      { label: "Metadata ready", tone: "info" },
      { label: "Embargo", tone: "warning" },
      { label: "Published", tone: "neutral" },
    ] satisfies StepPill[],
  },
  integrity: [
    {
      title: "Final approved thesis",
      text: "The approved version is the one archived.",
    },
    {
      title: "Controlled repository copy",
      text: "A new archival copy only with a proper version trail.",
    },
    {
      title: "Withdrawn records",
      text: "Removed from public discovery without deleting history.",
    },
    {
      title: "Auditable releases",
      text: "Publication, embargo and visibility decisions stay attributable.",
    },
  ] satisfies FeatureItem[],
};

/* Security */
export const SECURITY = {
  hero: {
    eyebrow: "Security principles",
    title:
      "Institutional boundaries should remain obvious even during support.",
    text: `${BRAND} separates identity, institution membership, role context, support ownership and temporary tenant-data access instead of collapsing them into one broad permission.`,
  } satisfies PageHeroContent,
  shield: [
    ["Tenant", "isolation"],
    ["Role & scope", "control"],
    ["Audit", "history"],
    ["Support", "access"],
  ] satisfies [string, string][],
  principles: [
    {
      title: "Tenant isolation",
      text: "Each institution has separate users, structure, configuration and records.",
    },
    {
      title: "Role & scope control",
      text: "Permissions are evaluated in the active institutional context.",
    },
    {
      title: "Immutable history",
      text: "Major actions, decisions and administrative changes stay attributable.",
    },
    {
      title: "No support impersonation",
      text: "Platform support acts under its own identity, never as another user.",
    },
    {
      title: "Temporary support access",
      text: "Institution-approved access is time-limited, scoped and recorded.",
    },
    {
      title: "Read-only operations role",
      text: "Operations staff see platform health and aggregate metrics, not private research records.",
    },
  ] satisfies FeatureItem[],
  panel: {
    title: "Support escalation is not tenant data authorization.",
    text: "A technical ticket may be escalated inside platform support without exposing private tenant data. If deeper tenant-data access is needed, the request must name the reason, scope and duration, and the institution must explicitly approve it.",
    steps: [
      { label: "Request with reason", tone: "info" },
      { label: "Institution approves", tone: "success" },
      { label: "Time-limited & logged", tone: "warning" },
    ] satisfies StepPill[],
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
    title:
      "Graduate research management built around accountable institutional workflows.",
    text: `${BRAND} is a COLTEK Technologies product focused on helping universities coordinate the full journey around graduate research from active supervision through final institutional archive.`,
  } satisfies PageHeroContent,
  mission: {
    overline: `Why ${BRAND} exists`,
    statement:
      "Graduate research should move through people and institutions without losing context, ownership or history.",
    steps: ["Student", "Supervisor", "Graduate School", "Examiner", "Archive"],
  },
  why: {
    title: `Why ${BRAND} exists`,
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
    title: "Talk to us about your institution.",
    text: "Use this enquiry form for institutional demos, product discussions, pilots or security/governance questions.",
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
