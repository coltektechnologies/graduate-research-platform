/** Text for post-defense corrections in the Graduate School workspace. */
export const POST_DEFENSE_TEXT = {
  queue: {
    title: 'Post-defense corrections',
    description: 'Corrections the defense panel asked for, the supervisor verification and Graduate School clearance.',
    search: 'Search by student or title',
    status: 'Status',
    all: 'All statuses',
    empty: 'No post-defense corrections',
    emptyText: 'A workspace opens when a defense outcome asks for minor or major corrections.',
    loadError: 'Post-defense corrections could not be loaded',
    owner: (owner: string) => `Next: ${owner}`,
    open: 'Open',
    defenses: 'Defense queue',
    several: 'This case has more than one post-defense correction workspace. Choose one.',
  },
  cycle: {
    title: 'Post-defense corrections',
    loadError: 'This correction workspace could not be loaded',
    items: 'Panel correction items',
    noItems: 'The panel did not list separate items.',
    submissions: 'Corrected final thesis versions',
    noSubmissions: 'The student has not submitted the corrected thesis yet.',
    version: (n: number, date: string) => `Version ${n} · submitted ${date}`,
    open: 'Open',
    openFailed: 'The thesis could not be opened',
    verifications: 'Supervisor verification',
    noVerifications: 'No verification has been routed yet.',
    clearance: 'Graduate School clearance',
    clearedOn: (date: string) => `Cleared ${date}`,
    notCleared: 'Not cleared yet',
    owner: 'Who acts next',
    mode: 'Verification',
    blocked: 'Waiting on',
    history: 'History',
    route: 'Retry supervisor routing',
    routeTitle: 'Retry supervisor routing?',
    routeText: 'Use this after the school setting or the supervisor assignment has been fixed. The submitted thesis version does not change.',
    routed: 'Supervisor routing retried',
    clear: 'Clear corrections',
    clearTitle: 'Clear the post-defense corrections?',
    clearText: 'Confirms that every required supervisor verified the current corrected thesis. Academic final approval is a separate step.',
    cleared: 'Corrections cleared. The case moves to academic final approval.',
    reason: 'Reason',
    reasonHint: 'Recorded in the history.',
    readOnly: 'Nothing for you to do here right now.',
    case: 'Open research case',
  },
} as const;

/** Tone by status word, so new backend statuses still get a sensible colour. */
export const postDefenseTone = (status: string): 'success' | 'warning' | 'danger' | 'info' | 'neutral' => {
  if (status.includes('cleared') || status.includes('verified') || status.includes('complete')) return 'success';
  if (status.includes('setup') || status.includes('change') || status.includes('return')) return 'warning';
  if (status.includes('cancel') || status.includes('fail') || status.includes('supersed')) return 'danger';
  if (status.includes('await') || status.includes('pending') || status.includes('submitted') || status.includes('verification')) return 'info';
  return 'neutral';
};
