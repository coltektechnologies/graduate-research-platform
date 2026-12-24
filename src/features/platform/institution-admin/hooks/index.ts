import { getProgrammePolicy, getSupervisionRule, subscribeToBackend, USE_MOCKS } from '@/features/platform/institution-admin/api/live';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useQuery } from '@/shared/hooks/useQuery';
import {
  getAcademicOverview,
  getProgramme,
  listAcademicYears,
  listDepartments,
  listProgrammes,
  listSchools,
} from '@/features/platform/institution-admin/api/academicApi';
import { getPolicy } from '@/features/platform/institution-admin/api/policyApi';
import {
  getAccessRequest,
  getTenantAccess,
  getTenantAuditEvent,
  getTenantTicket,
  listTenantAudit,
  listTenantTickets,
} from '@/features/platform/institution-admin/api/supportApi';
import {
  getInstitutionDashboard,
  getMembership,
  getProfileChange,
  listMemberships,
  listProfileChanges,
  subscribeToTenant,
} from '@/features/platform/institution-admin/api/usersApi';

export const useInstitutionDashboard = () => {
  const user = useCurrentUser();
  return useQuery(`ia:dashboard:${user.institutionId ?? ''}`, () => getInstitutionDashboard(user), subscribeToTenant);
};

export const useMemberships = () => {
  const user = useCurrentUser();
  return useQuery(`ia:members:${user.institutionId ?? ''}`, () => listMemberships(user), subscribeToTenant);
};

export const useMembership = (id: string) => useQuery(`ia:member:${id}`, () => getMembership(id), subscribeToTenant);

export const useProfileChanges = () => {
  const user = useCurrentUser();
  return useQuery(`ia:profile-changes:${user.institutionId ?? ''}`, () => listProfileChanges(user), subscribeToTenant);
};

export const useProfileChange = (id: string) => useQuery(`ia:profile-change:${id}`, () => getProfileChange(id), subscribeToTenant);

export const useAcademicOverview = () => useQuery('ia:academic', getAcademicOverview, subscribeToTenant);

export const useSchools = () => useQuery('ia:schools', listSchools, subscribeToTenant);

export const useDepartments = () => useQuery('ia:departments', listDepartments, subscribeToTenant);

export const useProgrammes = () => useQuery('ia:programmes', listProgrammes, subscribeToTenant);

export const useProgramme = (id: string) => useQuery(`ia:programme:${id}`, () => getProgramme(id), subscribeToTenant);

export const useAcademicYears = () => useQuery('ia:years', listAcademicYears, subscribeToTenant);

export const usePolicy = () => useQuery('ia:policy', getPolicy, subscribeToTenant);

export const useTenantTickets = () => {
  const user = useCurrentUser();
  return useQuery(`ia:tickets:${user.institutionId ?? ''}`, () => listTenantTickets(user), subscribeToTenant);
};

export const useTenantTicket = (id: string) => useQuery(`ia:ticket:${id}`, () => getTenantTicket(id), subscribeToTenant);

export const useTenantAccess = () => {
  const user = useCurrentUser();
  return useQuery(`ia:access:${user.institutionId ?? ''}`, () => getTenantAccess(user), subscribeToTenant);
};

export const useAccessRequest = (id: string) => useQuery(`ia:access-request:${id}`, () => getAccessRequest(id), subscribeToTenant);

export const useTenantAudit = () => {
  const user = useCurrentUser();
  return useQuery(`ia:audit:${user.institutionId ?? ''}`, () => listTenantAudit(user), subscribeToTenant);
};

export const useTenantAuditEvent = (id: string) => useQuery(`ia:audit-event:${id}`, () => getTenantAuditEvent(id), subscribeToTenant);

export const useSupervisionRule = () => useQuery('ia:supervision-rule', getSupervisionRule, subscribeToBackend);

/** Settings the institution configuration applies to one programme. Demo data keeps them on the programme, so this is null there. */
export const useProgrammePolicy = (qualificationLevel: string) =>
  useQuery(`ia:programme-policy:${qualificationLevel}`, () => (USE_MOCKS ? Promise.resolve(null) : getProgrammePolicy(qualificationLevel)), subscribeToBackend);
