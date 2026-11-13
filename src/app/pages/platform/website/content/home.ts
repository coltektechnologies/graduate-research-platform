import { PATHS } from '@/app/router/paths';
import type { Chip, FeatureItem, FlowStep, JourneyStage, PageHeroContent } from '@/features/platform/website';
import { BRAND } from './site';

export const HOME_HERO: PageHeroContent = {
  eyebrow: 'Graduate research lifecycle platform',
  title: 'One accountable journey. From supervision to archive.',
  text: `${BRAND} gives universities one structured operating layer for graduate research — keeping students, supervisors, examiners and Graduate School teams aligned around the same case record.`,
};

export const HOME_ACTIONS = {
  primary: { label: 'Request institutional demo', to: PATHS.website.contact },
  secondary: { label: 'Sign in', to: PATHS.platform.dashboard },
};

export const HOME_JOURNEY: { title: string; recordLabel: string; stages: JourneyStage[] } = {
  title: 'The graduate research journey',
  recordLabel: 'Live research record',
  stages: [
    {
      step: '01',
      label: 'Supervision',
      caption: 'Student and supervisors',
      owner: 'Supervisory team',
      summary: 'Chapters are reviewed and approved before the thesis moves forward.',
      status: 'done',
    },
    {
      step: '02',
      label: 'Submission',
      caption: 'Formal thesis upload',
      owner: 'Student',
      summary: 'The final thesis is submitted with its declarations and similarity report.',
      status: 'done',
    },
    {
      step: '03',
      label: 'Examination',
      caption: 'External examiners',
      owner: 'External examiners',
      summary: 'Examiners are reviewing the thesis and preparing their reports.',
      status: 'current',
    },
    {
      step: '04',
      label: 'Defense',
      caption: 'Panel and outcome',
      owner: 'Graduate School',
      summary: 'The defense is scheduled once every examiner report is received.',
      status: 'upcoming',
    },
    {
      step: '05',
      label: 'Archive',
      caption: 'Repository deposit',
      owner: 'Library team',
      summary: 'The approved thesis is deposited in the institutional repository.',
      status: 'upcoming',
    },
  ],
};

export const HOME_HIGHLIGHTS = [
  'One case record',
  'Role-scoped work',
  'Version integrity',
  'Complete audit history',
  'Institution-separated data',
];

export const HOME_OUTCOMES: { title: string; items: FeatureItem[] } = {
  title: 'Designed around the outcomes universities care about.',
  items: [
    { title: 'See what is pending', text: 'Every case, overdue item and blocked state stays visible.' },
    { title: 'Preserve the full record', text: 'Versions, decisions, reports and defense history remain traceable.' },
    { title: 'Make handoffs accountable', text: 'Every stage shows the current owner and the next expected action.' },
  ],
};

export const HOME_ARCHIVE_FLOW: { title: string; text: string; steps: FlowStep[]; action: { label: string; to: string } } = {
  title: 'From supervision to institutional archive',
  text: 'A single research case moves through submission, internal review, Graduate School processing, external examination, corrections, defense and repository processing without losing its history.',
  steps: [
    { label: 'Internal review', text: 'Supervisors and the department confirm the thesis is ready.' },
    { label: 'Graduate School', text: 'Eligibility, documents and examiner nominations are checked.' },
    { label: 'Examination', text: 'External examiners review the thesis and submit reports.' },
    { label: 'Defense', text: 'The panel meets, records the outcome and lists any corrections.' },
    { label: 'Repository', text: 'The final approved copy is deposited and published by policy.' },
  ],
  action: { label: 'See how it works', to: PATHS.website.howItWorks },
};

export const HOME_ROLES: { title: string; items: FeatureItem[] } = {
  title: 'One product, different responsibilities.',
  items: [
    { icon: 'students', title: 'Students', text: 'Know what comes next and what is needed from you.' },
    { icon: 'reviews', title: 'Supervisors & examiners', text: 'Review assigned work and record decisions.' },
    { icon: 'academicSetup', title: 'Graduate School', text: 'Operate the process and keep every case moving.' },
    { icon: 'institutions', title: 'Institution admins', text: 'Configure the structure and govern access.' },
  ],
};

export const HOME_BOUNDARIES: { title: string; text: string; chips: Chip[]; link: { label: string; to: string } } = {
  title: 'Institutional workflows without blurred boundaries.',
  text: 'Each institution keeps its own users, academic structure, configuration and records. Access stays role- and scope-controlled.',
  chips: [
    { label: 'Tenant isolated', tone: 'success' },
    { label: 'Audit always on', tone: 'neutral' },
    { label: 'Scoped support access', tone: 'info' },
  ],
  link: { label: 'Read about security', to: PATHS.website.security },
};
