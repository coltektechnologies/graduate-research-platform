import { useQuery } from '@/shared/hooks/useQuery';
import { getDashboard, getInstitution, getPilotPortfolio, listInstitutions } from '@/features/platform/platform-admin/api/institutionsApi';
import { getAuditEvent, getHealth, getIncident, getSettings, listPlatformAudit } from '@/features/platform/platform-admin/api/operationsApi';
import { subscribeToPlatform } from '@/features/platform/platform-admin/api/security';
import { getStaff, listStaff } from '@/features/platform/platform-admin/api/staffApi';
import { getSupportOverview, getTicket, listAccessRequests } from '@/features/platform/platform-admin/api/supportApi';

export const useDashboard = () => useQuery('pa:dashboard', getDashboard, subscribeToPlatform);

export const useInstitutions = () => useQuery('pa:institutions', listInstitutions, subscribeToPlatform);

export const useInstitution = (id: string) => useQuery(`pa:institution:${id}`, () => getInstitution(id), subscribeToPlatform);

export const usePilotPortfolio = () => useQuery('pa:pilots', getPilotPortfolio, subscribeToPlatform);

export const useSupportOverview = () => useQuery('pa:support', getSupportOverview, subscribeToPlatform);

export const useTicket = (id: string) => useQuery(`pa:ticket:${id}`, () => getTicket(id), subscribeToPlatform);

export const useAccessRequests = () => useQuery('pa:access', listAccessRequests, subscribeToPlatform);

export const useStaffList = () => useQuery('pa:staff', listStaff, subscribeToPlatform);

export const useStaffMember = (id: string) => useQuery(`pa:staff:${id}`, () => getStaff(id), subscribeToPlatform);

export const useHealth = () => useQuery('pa:health', getHealth, subscribeToPlatform);

export const useIncident = (id: string) => useQuery(`pa:incident:${id}`, () => getIncident(id), subscribeToPlatform);

export const usePlatformAudit = () => useQuery('pa:audit', listPlatformAudit, subscribeToPlatform);

export const useAuditEvent = (id: string) => useQuery(`pa:audit:${id}`, () => getAuditEvent(id));

export const useSettings = () => useQuery('pa:settings', getSettings, subscribeToPlatform);
