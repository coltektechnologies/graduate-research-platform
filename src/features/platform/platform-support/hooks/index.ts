import { useCurrentUser } from '@/shared/hooks/useSession';
import { useQuery } from '@/shared/hooks/useQuery';
import { getHealth, getIncident } from '@/features/platform/platform-support/api/healthApi';
import {
  getAccessRequest,
  getAuditEvent,
  getSupportDashboard,
  getTicket,
  listQueue,
  listSupportAudit,
  subscribeToSupport,
} from '@/features/platform/platform-support/api/supportApi';

export const useSupportDashboard = () => {
  const user = useCurrentUser();
  return useQuery(`ps:dashboard:${user.id}`, () => getSupportDashboard(user), subscribeToSupport);
};

export const useQueue = () => useQuery('ps:queue', listQueue, subscribeToSupport);

export const useTicket = (id: string) => useQuery(`ps:ticket:${id}`, () => getTicket(id), subscribeToSupport);

export const useAccessRequest = (id: string) => useQuery(`ps:access:${id}`, () => getAccessRequest(id), subscribeToSupport);

export const useHealth = () => useQuery('ps:health', getHealth, subscribeToSupport);

export const useIncident = (id: string) => useQuery(`ps:incident:${id}`, () => getIncident(id), subscribeToSupport);

export const useSupportAudit = () => useQuery('ps:audit', listSupportAudit, subscribeToSupport);

export const useAuditEvent = (id: string) => useQuery(`ps:audit-event:${id}`, () => getAuditEvent(id), subscribeToSupport);
