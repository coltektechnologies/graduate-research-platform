import { ENDPOINTS, galeAll } from '@/shared/api';
import { getAcademicStructure } from './structureApi';

export interface DefenseEligibility {
  id: string;
  name: string;
  title: string | null;
  programmeId: string;
  programme: string;
  stage: string;
  clearanceId: string | null;
  attemptNumber: number | null;
  attemptStatus: string | null;
  eligible: boolean;
  canClear: boolean;
  canSchedule: boolean;
  blockedReasons: string[];
  availableActions: string[];
}

export interface DefenseSession {
  id: string;
  startsAt: string;
  endsAt: string;
  venue: string;
  status: string;
  slotCount: number;
}

export interface DefenseQueue {
  students: DefenseEligibility[];
  sessions: DefenseSession[];
}

const DEFENSES = ENDPOINTS.examination.defenses;

/** Defense-queue students and sessions in the person's scope. */
export async function getDefenseQueue(institutionId: string): Promise<DefenseQueue> {
  const [rows, sessions, structure] = await Promise.all([
    galeAll<Omit<DefenseEligibility, 'programme'>>(DEFENSES.eligibility, { institutionId, query: { limit: 25 } }, 8),
    galeAll<DefenseSession>(DEFENSES.list, { institutionId, query: { limit: 25 } }, 8),
    getAcademicStructure(institutionId),
  ]);
  return {
    students: rows.map((row) => ({ ...row, programme: structure.programmeName(row.programmeId) })),
    sessions,
  };
}
