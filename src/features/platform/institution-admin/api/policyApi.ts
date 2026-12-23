import { roleLabel } from '@/shared/config/roles';
import type { SessionUser, TenantPolicy } from '@/shared/types/platform';
import { institutionsTable, mockMutation, mockQuery, policyStore, recordAudit } from '@/mocks';
import * as live from '@/features/platform/institution-admin/api/live';

const USE_MOCKS = live.USE_MOCKS;

/** True when a policy section is stored by the backend. Unsupported sections are hidden when live. */
export const isPolicySectionAvailable = (section: string): boolean =>
  USE_MOCKS || (live.SUPPORTED_POLICY_SECTIONS as readonly string[]).includes(section);

export type PolicySection = Exclude<keyof TenantPolicy, 'id' | 'version'>;

export const getPolicy = (): Promise<TenantPolicy> => (USE_MOCKS ? mockQuery(() => policyStore.get()) : live.getPolicy());

/** Saves one policy section when nobody else changed the policy since it was loaded. */
export const savePolicySection = <K extends PolicySection>(
  user: SessionUser,
  section: K,
  value: TenantPolicy[K],
  changes: string[],
  expectedVersion: number,
): Promise<TenantPolicy> =>
  !USE_MOCKS
    ? live.savePolicySection(section, value, changes, expectedVersion)
    : mockMutation(
    () => {
      const current = policyStore.get();
      const saved: TenantPolicy = { ...current, [section]: value, version: current.version + 1 };
      policyStore.set(saved);
      if (section === 'branding' && user.institutionId) {
        institutionsTable.update(user.institutionId, (institution) => ({
          readiness: { ...institution.readiness, branding: 'configured' },
        }));
      }
      recordAudit({
        actorName: user.name,
        actorRole: roleLabel(user.role),
        action: 'Institution policy changed',
        summary: changes.join('; '),
        targetLabel: section,
        institutionId: user.institutionId,
        institutionName: user.institutionId ? (institutionsTable.find(user.institutionId)?.name ?? null) : null,
        category: 'config',
        scope: 'tenant',
        context: changes,
      });
      return saved;
    },
    { expectedVersion, currentVersion: () => policyStore.get().version },
  );
