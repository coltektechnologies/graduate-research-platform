import type { NavIconName } from '@/shared/components/icons';

/** Landing-page copy and sample data — edit content here, not in components. */
export const LANDING_CONTENT = {
  status: 'Platform under development',
  headline: { lead: 'Gale Research and', accent: 'Thesis Tracker' },
  comingSoon: {
    title: 'Coming soon',
    body: 'We are building the platform now. Institutions will be onboarded in phases — dashboards, workflows and the repository will open as each module is ready.',
  },
  contactLabel: 'Contact the team',
  designSystemLabel: 'View design system',
} as const;

export interface Pillar {
  icon: NavIconName;
  title: string;
  body: string;
}

export const LANDING_PILLARS: Pillar[] = [
  {
    icon: 'researchCases',
    title: 'Research lifecycle',
    body: 'Proposal, supervision and submission tracked stage by stage, each with a clear action owner and next step.',
  },
  {
    icon: 'reviews',
    title: 'Examination',
    body: 'Supervisor reviews, external examiners and defenses coordinated with confirmations and a full audit trail.',
  },
  {
    icon: 'repository',
    title: 'Repository',
    body: 'Approved theses deposited and preserved in the institutional repository, ready for discovery.',
  },
];

export type StageState = 'done' | 'current' | 'upcoming';

/** Illustrative sample shown in the hero preview (not real data). */
export const PREVIEW_CASE = {
  reference: 'RC-0142',
  programme: 'MPhil thesis',
  title: 'Federated learning for low-resource clinical text',
  stages: [
    { label: 'Proposal', state: 'done' },
    { label: 'Supervision', state: 'done' },
    { label: 'Submission', state: 'current' },
    { label: 'Examination', state: 'upcoming' },
    { label: 'Defense', state: 'upcoming' },
    { label: 'Repository', state: 'upcoming' },
  ] as { label: string; state: StageState }[],
  nextAction: { label: 'Supervisor review', owner: 'Dr. Ama Mensah', due: 'Due in 5 days' },
  metric: { label: 'Active research cases', value: 327, delta: '+18 this month' },
  supervisor: { name: 'Dr. Ama Mensah', meta: ['Computer Science', 'Machine Learning'] },
  file: { name: 'Final Thesis v3', type: 'PDF', sizeBytes: 5_800_000, updatedAt: '2026-10-10' },
} as const;
