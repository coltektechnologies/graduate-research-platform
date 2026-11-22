import type { TicketCategory, TicketStatus } from '@/shared/types/platform';
import type { HelpRoute } from '@/features/platform/help-support/types';

export const HELP_COMMON = {
  title: 'Help & support',
  cancel: 'Cancel',
  open: 'Open',
  yesterday: 'Yesterday',
} as const;

export const ROUTE_LABELS: Record<HelpRoute, string> = {
  institution_support: 'Institution academic support',
  institution_admin: 'Institution administration',
  platform_support: 'Gale Platform Support',
};

export const ROUTE_DESCRIPTIONS: Record<HelpRoute, string> = {
  institution_support: 'Your Graduate School answers questions about academic process, deadlines and decisions.',
  institution_admin: 'Your institution admin handles accounts, roles and corrections to official records.',
  platform_support: 'COLTEK handles technical faults. They see your description, not your thesis or academic records.',
};

/** Request status as the reporter sees it. */
export const REQUEST_STATUS_LABELS: Record<TicketStatus, string> = {
  new: 'Received',
  assigned: 'Received',
  in_progress: 'Being worked on',
  awaiting_institution: 'Waiting on your institution',
  awaiting_access: 'Being worked on',
  resolved: 'Resolved',
  closed: 'Closed',
};

export const CATEGORY_TEXT: Record<TicketCategory, { title: string; description: string }> = {
  academic: { title: 'Academic or process question', description: 'Deadlines, review stages, supervision or examination process.' },
  official_record: { title: 'Official record correction', description: 'Name, programme, student ID or other institution-held records.' },
  account: { title: 'Account or access', description: 'Sign-in, roles, missing permissions or MFA.' },
  technical: { title: 'Technical problem', description: 'Something in Gale is broken, slow or showing an error.' },
};

export const HOME_TEXT = {
  description: 'Find answers, or send a request to the right team.',
  search: 'Search help topics',
  newRequest: 'New request',
  myRequests: 'My requests',
  guidesTitle: 'Common questions',
  noResults: 'No topics match your search.',
  routingTitle: 'Who handles what',
  contactsTitle: 'Contacts',
  contacts: { graduateSchool: 'Graduate school', support: 'Academic process support', phone: 'Phone' },
  recentTitle: 'Recent requests',
  recentEmpty: 'You have not sent any requests yet.',
  viewAll: 'View all',
  platformTitle: 'Platform staff',
  platformText: 'Platform staff raise issues through the internal COLTEK channels. Institution requests are handled in your workspace queue.',
  guides: [
    {
      id: 'deadlines',
      question: 'Who decides review deadlines?',
      answer: 'Your institution sets default review and report deadlines. Ask your Graduate School if a deadline on your case looks wrong.',
    },
    {
      id: 'record',
      question: 'My name or programme is wrong. How do I fix it?',
      answer: 'Send an official record correction request. Your institution admin reviews it against university records before the change is made.',
    },
    {
      id: 'upload',
      question: 'My thesis upload failed. What should I do?',
      answer: 'Try again on a stable connection. If it keeps failing, send a technical request with the time and the error message you saw.',
    },
    {
      id: 'mfa',
      question: 'I lost access to my authenticator app.',
      answer: 'Send an account request. Your institution admin can reset MFA after confirming your identity.',
    },
    {
      id: 'privacy',
      question: 'Can COLTEK staff read my thesis?',
      answer: 'No. Platform Support has no standing access to institution data. Any access is time-boxed, limited in scope and approved by your institution.',
    },
  ],
} as const;

export const NEW_REQUEST_TEXT = {
  title: 'New request',
  description: 'Tell us what you need. We send it to the team that can act on it.',
  steps: { category: 'What is it about?', details: 'Details' },
  routedTo: 'This goes to',
  fields: {
    title: 'Subject',
    module: 'Area',
    caseRef: 'Case reference (optional)',
    description: 'Description',
  },
  descriptionPlaceholder: 'What happened, when, and what you expected',
  technicalHint: 'Describe the problem only. Do not paste thesis text, marks or reviewer comments.',
  required: 'This field is required.',
  next: 'Continue',
  back: 'Back',
  submit: 'Send request',
  confirmTitle: 'Send this request?',
  confirmText: (team: string) => `It will go to ${team}. You will see replies under My requests.`,
  sent: 'Request sent',
  noInstitution: 'Requests are available to institution members. Platform staff should use the internal COLTEK channel.',
} as const;

export const REQUESTS_TEXT = {
  title: 'My requests',
  description: 'Requests you have sent and their progress.',
  filterLabel: 'Request filter',
  filters: { open: 'Open', resolved: 'Resolved', all: 'All' },
  emptyTitle: 'No requests yet',
  emptyText: 'Requests you send will appear here.',
} as const;

export const REQUEST_TEXT = {
  routedTo: (team: string) => `Handled by ${team}`,
  conversationTitle: 'Conversation',
  replyLabel: 'Reply',
  replyPlaceholder: 'Add more detail or answer a question',
  send: 'Send',
  sent: 'Reply sent',
  detailsTitle: 'Details',
  fields: { reference: 'Reference', category: 'Type', module: 'Area', caseRef: 'Case', created: 'Sent' },
  progressTitle: 'Progress',
  progress: { sent: 'Sent', received: 'Picked up', resolved: 'Resolved' },
  resolvedTitle: 'Resolved',
  createdTitle: 'Request sent',
  createdText: 'We will notify you when there is a reply.',
} as const;

export const OPERATIONS_HELP_TEXT = {
  title: 'Help & support',
  description: 'How the operations workspace works and how to get changes made.',
  guidesTitle: 'Using this workspace',
  guides: [
    { id: 'read-only', question: 'Why can I not change anything?', answer: 'Operations Viewers have read-only access by design. Platform Admin makes lifecycle, staff and settings changes.' },
    { id: 'audit', question: 'Why are some audit details hidden?', answer: 'Reasons, notes and before/after values can contain personal or sensitive data, so only summaries are shown here.' },
    { id: 'health', question: 'Where do incident updates come from?', answer: 'Platform Admin posts incident updates. The health page refreshes on demand with the latest status.' },
    { id: 'export', question: 'What is in the portfolio export?', answer: 'Institution names, lifecycle, health and usage counts. It never includes contacts or academic data.' },
  ],
  contactTitle: 'Ask Platform Admin',
  contactText: 'Send a question or change request to the Platform Admin team.',
  contactAction: 'Send a question',
  dialogTitle: 'Send a question to Platform Admin',
  dialogText: 'Platform Admin will reply by email. Do not include personal data about students or staff.',
  subject: 'Subject',
  message: 'Message',
  required: 'This field is required.',
  sendAction: 'Send',
  sent: 'Question sent to Platform Admin',
} as const;
