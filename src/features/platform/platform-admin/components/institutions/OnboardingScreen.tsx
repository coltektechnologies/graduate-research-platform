import { Link } from 'react-router-dom';
import { type BadgeTone, PageHeader, Panel, QueryView, SkeletonDetail, StatusBadge, type StepItem, StepList } from '@/shared/components/ui';
import type { OnboardingStepId, ReadinessState } from '@/shared/types/platform';
import { COMMON_TEXT, LIFECYCLE_LABELS } from '@/features/platform/platform-admin/content/common';
import { ONBOARDING_TEXT } from '@/features/platform/platform-admin/content/institutions';
import { useInstitution } from '@/features/platform/platform-admin/hooks';
import type { InstitutionView, LinksProps } from '@/features/platform/platform-admin/types';
import { formatDate } from '@/shared/utils/format';
import { AdmitInstitutionCard } from './AdmitInstitutionCard';

const TEXT = ONBOARDING_TEXT;
type StepState = keyof typeof TEXT.states;

const STATE_TONES: Record<StepState, BadgeTone> = { complete: 'success', sent: 'info', pending: 'warning', expired: 'danger', needs_action: 'warning' };

const readinessState = (state: ReadinessState): StepState => (state === 'configured' ? 'complete' : state === 'needs_action' ? 'needs_action' : 'pending');

const checked = (value: boolean | undefined, fallback: StepState): StepState => (value === undefined ? fallback : value ? 'complete' : 'pending');

const stepStates = (item: InstitutionView): Record<OnboardingStepId, StepState> => ({
  tenant: checked(item.onboardingChecks?.identity, 'complete'),
  invitation: item.primaryAdmin.state === 'active' ? 'complete' : item.primaryAdmin.state === 'expired' ? 'expired' : 'sent',
  activation: checked(item.onboardingChecks?.administrator, item.primaryAdmin.state === 'active' ? 'complete' : 'pending'),
  academic: checked(item.onboardingChecks?.academicStructure, readinessState(item.readiness.academicStructure)),
  workflow: readinessState(item.readiness.workflowPolicy),
  branding: readinessState(item.readiness.branding),
});

export interface OnboardingScreenProps extends LinksProps {
  institutionId: string;
}

/** Setup checklist for a new tenant. */
export function OnboardingScreen({ institutionId, links }: OnboardingScreenProps) {
  const institution = useInstitution(institutionId);

  return (
    <QueryView query={institution} loading={<SkeletonDetail />}>
      {(item) => {
        const states = stepStates(item);
        // The backend tracks identity, administrator and academic structure only.
        const ids = (Object.keys(TEXT.steps) as OnboardingStepId[]).filter((id) => !item.partial || (id !== 'workflow' && id !== 'branding'));
        const done = ids.filter((id) => states[id] === 'complete').length;
        const targetFor = (id: OnboardingStepId) => (id === 'invitation' || id === 'activation' ? links.initialAdmin(item.id) : links.institution(item.id));

        const steps: StepItem[] = ids.map((id) => ({
          id,
          title: TEXT.steps[id],
          description: TEXT.descriptions[id],
          done: states[id] === 'complete',
          status: <StatusBadge tone={STATE_TONES[states[id]]}>{TEXT.states[states[id]]}</StatusBadge>,
          action: (
            <Link to={targetFor(id)} className="inline-flex items-center gap-1 type-label text-primary hover:underline">
              {states[id] === 'complete' ? COMMON_TEXT.view : COMMON_TEXT.open}
            </Link>
          ),
        }));

        return (
          <div className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={[
                { label: COMMON_TEXT.institutions, to: links.institutions },
                { label: item.shortName, to: links.institution(item.id) },
                { label: TEXT.title },
              ]}
              title={TEXT.title}
              description={TEXT.subtitle(item.name, item.tenantKey)}
              actions={<StatusBadge tone={item.lifecycle === 'onboarding' ? 'warning' : 'success'}>{LIFECYCLE_LABELS[item.lifecycle]}</StatusBadge>}
            />
            <div className="flex flex-col gap-2">
              <p className="type-caption text-fg-muted">{TEXT.progress(done, ids.length)}</p>
              <div className="h-1.5 overflow-hidden rounded-pill bg-surface-muted">
                <span
                  className="block h-full origin-left animate-grow-x rounded-pill bg-success transition-[width] duration-500"
                  style={{ width: `${(done / ids.length) * 100}%` }}
                />
              </div>
            </div>
            <StepList steps={steps} />
            {item.attestation !== undefined && item.lifecycle === 'onboarding' && (
              <Panel tone={item.attestation ? 'success' : 'warning'} size="sm" title={TEXT.attestationTitle}>
                {item.attestation ? TEXT.attestation(item.attestation.policyReference, formatDate(item.attestation.recordedAt)) : TEXT.noAttestation}
              </Panel>
            )}
            {item.lifecycle === 'onboarding' && <AdmitInstitutionCard institution={item} />}
            <Panel tone="info" size="sm">
              {TEXT.note}
            </Panel>
          </div>
        );
      }}
    </QueryView>
  );
}
