import { useQuery } from '@/shared/hooks/useQuery';
import {
  getAuditEvent,
  getHealth,
  getIncident,
  getInstitution,
  getOperationsDashboard,
  listAudit,
  listInstitutions,
  subscribeToOperations,
} from '@/features/platform/operations/api/operationsApi';

export const useOperationsDashboard = () => useQuery('ov:dashboard', getOperationsDashboard, subscribeToOperations);

export const useInstitutions = () => useQuery('ov:institutions', listInstitutions, subscribeToOperations);

export const useInstitution = (id: string) => useQuery(`ov:institution:${id}`, () => getInstitution(id), subscribeToOperations);

export const useHealth = () => useQuery('ov:health', getHealth, subscribeToOperations);

export const useIncident = (id: string) => useQuery(`ov:incident:${id}`, () => getIncident(id), subscribeToOperations);

export const useAudit = () => useQuery('ov:audit', listAudit, subscribeToOperations);

export const useAuditEvent = (id: string) => useQuery(`ov:audit-event:${id}`, () => getAuditEvent(id), subscribeToOperations);
