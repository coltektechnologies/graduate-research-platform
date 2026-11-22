import type { MembershipState } from '@/shared/types/platform';

export const MEMBERSHIP_STATE_LABELS: Record<MembershipState, string> = {
  active: 'Active',
  invited: 'Invited',
  suspended: 'Suspended',
  deactivated: 'Deactivated',
};

/** Wording shared by Institution Admin screens. */
export const IA_COMMON = {
  open: 'Open',
  view: 'View',
  cancel: 'Cancel',
  back: 'Back',
  configure: 'Configure',
  edit: 'Edit',
  save: 'Save',
  conflict: {
    title: 'This governance record changed',
    description:
      'Another authorized administrator saved a newer version while you were editing. Your unsaved values are preserved locally; review the latest state before retrying.',
    loaded: (version: number) => `Loaded configuration version: ${version}`,
    latest: (version: number) => `Latest configuration version: ${version}`,
  },
  emptyFiltered: {
    title: 'No matching governance records',
    description: 'No records match these filters. This is different from a genuinely empty queue, so check the filters before assuming nothing needs action.',
  },
  yesterday: 'Yesterday',
} as const;
