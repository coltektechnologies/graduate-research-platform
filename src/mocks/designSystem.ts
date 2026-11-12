/** Sample rows for the design-system review page. */
export interface SampleCase {
  id: string;
  student: string;
  programme: string;
  stage: string;
  status: string;
  updated: string;
}

export const SAMPLE_CASES: SampleCase[] = [
  { id: 'RC-0142', student: 'Frederick Owusu-Bonsu', programme: 'MPhil Computer Science', stage: 'Submission', status: 'Due soon', updated: '2026-11-09' },
  { id: 'RC-0139', student: 'Abena Asantewaa', programme: 'PhD Public Health', stage: 'Examination', status: 'In review', updated: '2026-11-07' },
  { id: 'RC-0131', student: 'Kwesi Appiah', programme: 'MSc Data Science', stage: 'Defense', status: 'Approved', updated: '2026-11-02' },
  { id: 'RC-0127', student: 'Nana Ama Boateng', programme: 'MPhil Economics', stage: 'Corrections', status: 'Overdue', updated: '2026-10-28' },
];
