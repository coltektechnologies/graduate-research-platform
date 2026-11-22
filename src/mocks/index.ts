// Mock data and handlers for local development. Replaced by API calls when the backend is ready.
export { daysFromNow, daysUntil, MOCK_NOW, nowIso } from './clock';
export { MOCK_CONFIG, type MockPreviewState } from './config';
export { createEmitter, dataChanges, type Emitter, type Listener } from './db/emitter';
export { createId, createTable, type Identified, type Table } from './db/table';
export { DEFAULT_TENANT_KEY, MOCK_INVITATIONS, MOCK_SUSPENDED_EMAILS, type MockInvitation } from './platform/auth';
export {
  accountProfilesTable,
  MOCK_ACADEMIC_CONTEXTS,
  MOCK_SESSION_DEVICE,
  profileChangeRequestsTable,
} from './platform/accounts';
export { auditTable, recordAudit, settingsStore } from './platform/audit';
export { incidentsTable, servicesTable } from './platform/health';
export { institutionsTable } from './platform/institutions';
export { staffTable } from './platform/staff';
export { accessRequestsTable, ticketsTable } from './platform/support';
export {
  academicYearsTable,
  departmentsTable,
  membershipsTable,
  policyStore,
  programmesTable,
  schoolsTable,
  TENANT_ROLES,
} from './platform/tenant';
export {
  getPreviewState,
  isConflictError,
  MockConflictError,
  mockMutation,
  mockQuery,
  MockRequestError,
  type MockMutationOptions,
  type MockQueryOptions,
} from './request';
export { describeAccount, findAccountByEmail, MOCK_ACCOUNTS, MOCK_SESSION_USER, sessionStore } from './session';
