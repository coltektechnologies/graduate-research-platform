import { PATHS } from '@/app/router/paths';
import type {
  Chip,
  ContactFormContent,
  CtaContent,
  FeatureItem,
  HubNode,
  PageHeroContent,
  TimelineStage,
} from '@/features/platform/website';
import { BRAND } from './site';

const DEMO_CTA = { label: 'Request institutional demo', to: PATHS.website.contact };

/* Product */
export const PRODUCT = {
  hero: {
    eyebrow: 'Product',
    title: 'One operating system for the graduate research journey.',
    text: `${BRAND} connects the records, actions and decisions that usually live across email, spreadsheets and disconnected documents.`,
  } satisfies PageHeroContent,
  network: [
    { label: 'Student', icon: 'students' },
    { label: 'Supervisor', icon: 'supervisors' },
    { label: 'Graduate School', icon: 'academicSetup' },
    { label: 'Repository', icon: 'repository' },
  ] satisfies HubNode[],
  features: [
    { title: 'Research case management', text: 'A dedicated record for every stage, action owner and supporting document.' },
    { title: 'Versioned thesis submissions', text: 'Every submission is kept, compared and never silently overwritten.' },
    { title: 'Reviews & correction cycles', text: 'Structured feedback from supervisors and examiners, tracked to completion.' },
    { title: 'Graduate School operations', text: 'Eligibility checks, examiner nominations and approvals in one queue.' },
    { title: 'Defense & post-defense', text: 'Scheduling, panels, outcomes and corrections recorded against the case.' },
    { title: 'Repository processing', text: 'Approved theses move through metadata, visibility and release rules.' },
  ] satisfies FeatureItem[],
  panel: {
    title: 'What the product makes visible',
    text: 'Everyone sees the same case: its current stage, who owns the next action and how long it has been waiting.',
    chips: [
      { label: 'Case history', tone: 'info' },
      { label: 'Clear ownership', tone: 'success' },
      { label: 'Institution-level oversight', tone: 'neutral' },
    ] satisfies Chip[],
  },
  cta: {
    title: `See how ${BRAND} fits your process`,
    text: 'We will walk through your current graduate research workflow and show where each step lives in the product.',
    action: DEMO_CTA,
  } satisfies CtaContent,
};

/* How it works */
export const HOW_IT_WORKS = {
  hero: {
    eyebrow: 'How it works',
    title: 'A graduate research case should never disappear between people.',
    text: `${BRAND} keeps each handoff explicit: who owns the next action, what changed, and what the workflow is waiting for.`,
  } satisfies PageHeroContent,
  strip: {
    title: 'One continuous research journey',
    text: 'Every action stays connected to the same case.',
    steps: ['Submit', 'Review', 'Examine', 'Defend', 'Archive'],
  },
  stages: [
    { title: 'Supervision', text: 'Working drafts and progress are reviewed with the supervisory team.', owner: 'Supervisor', status: 'Working draft' },
    { title: 'Formal submission', text: 'The student submits the thesis with the required declarations.', owner: 'Student', status: 'Submitted' },
    { title: 'Internal review', text: 'The department confirms the thesis is ready for examination.', owner: 'Department', status: 'Under review' },
    { title: 'Graduate School', text: 'Eligibility and documents are checked and examiners are nominated.', owner: 'Graduate School', status: 'Processing' },
    { title: 'External examination', text: 'Examiners review the thesis and submit their reports.', owner: 'External examiner', status: 'With examiners' },
    { title: 'Corrections', text: 'Required corrections are tracked until they are approved.', owner: 'Student', status: 'Corrections' },
    { title: 'Defense', text: 'The panel meets, records the outcome and signs off.', owner: 'Defense panel', status: 'Scheduled' },
    { title: 'Final repository', text: 'The approved thesis is deposited and published by policy.', owner: 'Library team', status: 'Archiving' },
  ] satisfies TimelineStage[],
  cta: {
    title: 'Walk through every stage with your team',
    text: 'We will map your current process to these stages, including the steps that are unique to your institution.',
    action: DEMO_CTA,
  } satisfies CtaContent,
};

/* For universities */
export const UNIVERSITIES = {
  hero: {
    eyebrow: 'For universities',
    title: 'Graduate research operations need more than a document repository.',
    text: `${BRAND} gives Graduate Schools and university administrators a structured system for operational visibility, configured workflows and preserved records.`,
  } satisfies PageHeroContent,
  hub: {
    centre: { label: 'Institution', icon: 'institutions' },
    nodes: [
      { label: 'Students', icon: 'students' },
      { label: 'Faculties', icon: 'academicSetup' },
      { label: 'Examiners', icon: 'reviews' },
      { label: 'Records', icon: 'repository' },
    ],
  } satisfies { centre: HubNode; nodes: HubNode[] },
  features: [
    { title: 'Centralized process', text: 'One place for every active case, from first submission to final deposit.' },
    { title: 'Institution-owned structure', text: 'Faculties, departments and programmes configured to match your university.' },
    { title: 'Supervisor & examiner directories', text: 'Know who is assigned, who is available and who has a conflict.' },
    { title: 'Defense administration', text: 'Schedule panels, record outcomes and track corrections without spreadsheets.' },
    { title: 'Audit & governance', text: 'A complete, read-only history of every decision and status change.' },
    { title: 'Institutional repository', text: 'Approved work flows into a governed, searchable archive.' },
  ] satisfies FeatureItem[],
  panel: {
    title: 'University control stays visible.',
    text: 'Each institution decides its own workflow, roles and policies. Configuration changes are recorded like any other action.',
    chips: [
      { label: 'Own workflows', tone: 'success' },
      { label: 'Own policies', tone: 'info' },
      { label: 'Change history', tone: 'warning' },
    ] satisfies Chip[],
  },
  cta: {
    title: `See ${BRAND} against your institution's real process`,
    text: 'Bring your current workflow and we will configure a walkthrough around it.',
    action: DEMO_CTA,
  } satisfies CtaContent,
};

/* Repository */
export const REPOSITORY = {
  hero: {
    eyebrow: 'Repository',
    title: 'Turn completed research into a discoverable institutional record.',
    text: 'Repository processing begins after academic approval and handles metadata, visibility, embargo and publication without disrupting the academic record.',
  } satisfies PageHeroContent,
  visualCaption: 'Research that remains discoverable',
  metadata: [
    { title: 'Student & thesis title', text: 'Captured once and carried through to the archive.' },
    { title: 'Programme & department', text: 'Organised by the structure your institution configures.' },
    { title: 'Visibility rules', text: 'Public, institution-only or restricted by policy.' },
    { title: 'Supervisors', text: 'Linked to the people who guided the work.' },
    { title: 'Keywords & abstract', text: 'Searchable descriptions for discovery.' },
    { title: 'Embargo dates', text: 'Release happens on schedule, not by accident.' },
  ] satisfies FeatureItem[],
  panel: {
    title: 'Publication is a policy decision, not an automatic side effect.',
    text: 'Approval of a thesis and its publication are separate steps. The library team applies visibility and embargo rules before anything becomes public.',
    chips: [
      { label: 'Approved', tone: 'success' },
      { label: 'Metadata ready', tone: 'info' },
      { label: 'Embargo', tone: 'warning' },
      { label: 'Published', tone: 'neutral' },
    ] satisfies Chip[],
  },
  integrity: [
    { title: 'Final approved file', text: 'The archived copy is the one that was approved.' },
    { title: 'Controlled repository copy', text: 'Changes after deposit are versioned and recorded.' },
    { title: 'Withdrawn records', text: 'Withdrawals keep a reason and a history.' },
    { title: 'Retention', text: 'Records are kept according to institutional policy.' },
  ] satisfies FeatureItem[],
};

/* Security */
export const SECURITY = {
  hero: {
    eyebrow: 'Security',
    title: 'Institutional boundaries should remain obvious — even during support.',
    text: `${BRAND} separates identity, institution membership, role context, support impersonation and temporary access, so each institution's data stays its own.`,
  } satisfies PageHeroContent,
  hub: {
    centre: { label: 'Protected data', icon: 'lock' },
    nodes: [
      { label: 'Tenant', icon: 'institutions' },
      { label: 'Role scope', icon: 'key' },
      { label: 'Audit', icon: 'audit' },
      { label: 'Support', icon: 'support' },
    ],
  } satisfies { centre: HubNode; nodes: HubNode[] },
  principles: [
    { icon: 'institutions', title: 'Tenant isolation', text: 'Every institution has its own users, structure and records.' },
    { icon: 'key', title: 'Role & scope controls', text: 'People see only the cases their role and scope allow.' },
    { icon: 'audit', title: 'Immutable history', text: 'Decisions and changes are recorded and cannot be edited away.' },
    { icon: 'support', title: 'Managed support access', text: 'Support access is requested, approved and time-limited.' },
    { icon: 'shield', title: 'Protected sign-in', text: 'Sessions and credentials are handled to current security practice.' },
    { icon: 'file', title: 'Secure file handling', text: 'Thesis files are stored privately and served only to permitted users.' },
  ] satisfies FeatureItem[],
  panel: {
    title: 'Support escalation is not tenant data authorization.',
    text: 'Platform support staff cannot browse institutional data by default. Access is granted for a specific case, for a limited time, and every action is logged.',
    chips: [
      { label: 'Requested', tone: 'info' },
      { label: 'Time-limited', tone: 'warning' },
      { label: 'Fully logged', tone: 'success' },
    ] satisfies Chip[],
  },
  cta: {
    title: 'Need a deeper institutional security discussion?',
    text: 'Our team can walk your IT and data protection staff through the architecture and controls.',
    action: { label: 'Contact security', to: PATHS.website.contact },
  } satisfies CtaContent,
};

/* About & contact */
export const ABOUT = {
  hero: {
    eyebrow: 'About',
    title: 'Graduate research management built around accountable institutional workflows.',
    text: `${BRAND} is focused on helping universities run graduate research with clear ownership, preserved history and visible progress.`,
  } satisfies PageHeroContent,
  strip: {
    title: 'Graduate research should move through people and institutions without losing context, ownership or history.',
    steps: ['Student', 'Supervisor', 'Department', 'Examiner', 'Archive'],
  },
  why: {
    title: `Why ${BRAND} exists`,
    text: 'Graduate research often moves through email threads, shared drives and spreadsheets. Cases stall, history is lost and nobody is sure who acts next. We built a single, accountable record for the whole journey.',
  } satisfies FeatureItem,
  goal: {
    title: 'What the product is trying to make normal',
    text: 'Every case has a current stage, an action owner, a next step and a complete history — visible to everyone who needs it, and only to them.',
  } satisfies FeatureItem,
  contact: {
    id: 'contact',
    title: 'Talk to us about your institution.',
    text: 'Share a little about your Graduate School and we will arrange a walkthrough.',
    form: {
      roles: [
        { value: 'graduate-school', label: 'Graduate School' },
        { value: 'faculty', label: 'Faculty or department' },
        { value: 'it', label: 'IT or data protection' },
        { value: 'library', label: 'Library or repository' },
        { value: 'other', label: 'Other' },
      ],
      submitLabel: 'Send enquiry',
      successTitle: 'Enquiry sent',
      successText: 'Thank you. Our team will contact you within two working days.',
      errorTitle: 'Please check the highlighted fields',
    } satisfies ContactFormContent,
    topics: {
      title: 'Institutional conversations',
      items: ['Product demonstrations', 'Workflow configuration', 'Data migration', 'Repository policy', 'Security reviews'],
    },
    company: {
      title: 'A COLTEK Technologies product',
      text: `${BRAND} is designed and built by COLTEK Technologies for universities and graduate schools.`,
    } satisfies FeatureItem,
  },
};
