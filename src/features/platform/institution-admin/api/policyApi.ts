import type { SessionUser, TenantPolicy } from '@/shared/types/platform';
import * as live from '@/features/platform/institution-admin/api/live';


/** True when a policy section is stored by the backend. Unsupported sections are hidden when live. */
export const isPolicySectionAvailable = (section: string): boolean =>
  (live.SUPPORTED_POLICY_SECTIONS as readonly string[]).includes(section);

export type PolicySection = Exclude<keyof TenantPolicy, 'id' | 'version'>;

export const getPolicy = (): Promise<TenantPolicy> => (live.getPolicy());

/** Saves one policy section when nobody else changed the policy since it was loaded. */
export const savePolicySection = <K extends PolicySection>(
  _user: SessionUser,
  section: K,
  value: TenantPolicy[K],
  changes: string[],
  expectedVersion: number,
): Promise<TenantPolicy> =>
  live.savePolicySection(section, value, changes, expectedVersion);
