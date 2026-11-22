import type { DefenseSession } from './types';

export const DEFENSE_SESSIONS: DefenseSession[] = [
  {
    id: 'DEF-2026-024',
    date: '24 Nov 2026',
    venue: 'Conference Room 2',
    status: 'Published',
    students: [
      { id: 'ama-osei', caseId: 'GR-2026-0142', name: 'Ama Osei', programme: 'MPhil Computer Science', thesisVersion: 'Final Thesis v4', time: '09:00', panel: 'Panel A', status: 'Scheduled' },
      { id: 'mavis-kusi', caseId: 'GR-2026-0181', name: 'Mavis Kusi', programme: 'PhD Computer Science', thesisVersion: 'Final Thesis v5', time: '09:45', panel: 'Panel A', status: 'Scheduled' },
      { id: 'samuel-adu', caseId: 'GR-2026-0099', name: 'Samuel Adu', programme: 'MPhil Data Science', thesisVersion: 'Final Thesis v3', time: '10:30', panel: 'Panel A', status: 'Scheduled' },
      { id: 'daniel-mensah', caseId: 'GR-2026-0098', name: 'Daniel Mensah', programme: 'MPhil Computer Science', thesisVersion: 'Final Thesis v4', time: '11:15', panel: 'Panel B', status: 'Scheduled' },
    ],
  },
  { id: 'DEF-2026-025', date: '28 Nov 2026', venue: 'Online / Teams', status: 'Draft', students: [
    { id: 'kwame-asare', caseId: 'GR-2025-0188', name: 'Kwame Asare', programme: 'MPhil Computer Science', thesisVersion: 'Examination Copy v1', time: '09:00', panel: 'Panel A', status: 'Scheduled' },
  ] },
  { id: 'DEF-2026-019', date: '30 Oct 2026', venue: 'Conference Room 1', status: 'Completed', students: [
    { id: 'akosua-boateng', caseId: 'GR-2026-0021', name: 'Akosua Boateng', programme: 'PhD Computer Science', thesisVersion: 'Final Thesis v3', time: '09:00', panel: 'Panel A', status: 'Completed' },
  ] },
  { id: 'DEF-2026-017', date: '18 Oct 2026', venue: 'Graduate Seminar Room', status: 'Postponed', students: [
    { id: 'efua-addo', caseId: 'GR-2026-0057', name: 'Efua Addo', programme: 'MPhil Economics', thesisVersion: 'Final Thesis v2', time: '10:00', panel: 'Panel B', status: 'Postponed' },
  ] },
];
