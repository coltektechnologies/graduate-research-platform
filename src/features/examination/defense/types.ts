export interface DefenseStudent {
  id: string;
  name: string;
  programme: string;
  thesisVersion: string;
  time: string;
  panel: string;
  status: 'Scheduled' | 'Completed' | 'Postponed';
  caseId: string;
}

export interface DefenseSession {
  id: string;
  date: string;
  venue: string;
  status: 'Draft' | 'Published' | 'Completed' | 'Postponed';
  students: DefenseStudent[];
}
