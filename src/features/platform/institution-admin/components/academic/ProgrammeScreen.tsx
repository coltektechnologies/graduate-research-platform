import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, CardHeader, ConflictDialog, DescriptionList, Input, PageHeader, Panel, QueryView, SkeletonDetail, StatusBadge, Switch } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { cn } from '@/shared/utils/cn';
import { saveProgrammeConfig, type ProgrammeConfig, type ProgrammeView } from '@/features/platform/institution-admin/api/academicApi';
import { ACADEMIC_TEXT, PROGRAMME_TEXT, PROGRAMMES_TEXT, SUPERVISOR_CATEGORY_LABELS } from '@/features/platform/institution-admin/content/academic';
import { IA_COMMON } from '@/features/platform/institution-admin/content/common';
import { useProgramme, useProgrammePolicy } from '@/features/platform/institution-admin/hooks';
import type { InstitutionAdminLinks, LinksProps } from '@/features/platform/institution-admin/types';

/** Review rules and supervisor categories live in the institution configuration on the backend. */

const TEXT = PROGRAMME_TEXT;

export interface ProgrammeScreenProps extends LinksProps {
  programmeId: string;
}

const pill = 'rounded-pill border px-3 py-1.5 type-label';

/** Read-only categories, clearance and review timing the institution configuration applies to this programme. */
function useLivePolicy(programme: ProgrammeView, links: InstitutionAdminLinks) {
  const policy = useProgrammePolicy(programme.level);
  const data = policy.data;
  const required = data
    ? [
        { id: 'primary', count: data.primaryMinimum ?? 0 },
        { id: 'co', count: data.coSupervisorMinimum ?? 0 },
      ] as const
    : [];
  const source = !data ? null : data.source === 'qualification' ? TEXT.fromQualification(programme.level) : data.source === 'institution' ? TEXT.fromInstitution : TEXT.fromNothing;

  return {
    categories: (
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 type-label text-fg">{TEXT.categories}</legend>
        <div className="flex flex-wrap gap-2">
          {required.map((item) => (
            <span key={item.id} className={cn(pill, item.count > 0 ? 'border-primary/30 bg-primary-soft text-primary' : 'border-border bg-surface-muted text-fg-muted')}>
              {TEXT.categoryCount(SUPERVISOR_CATEGORY_LABELS[item.id], item.count)}
            </span>
          ))}
        </div>
        {data && <p className="type-caption text-fg-muted">{source}</p>}
      </fieldset>
    ),
    policy: (
      <Card className="flex flex-col gap-4 border-info/20 bg-info-soft">
        <CardHeader className="mb-0" title={<span className="text-info">{TEXT.policyTitle}</span>} />
        <div className="flex flex-col gap-1">
          <p className="type-caption text-fg-muted">{TEXT.clearance}</p>
          <p className="type-body text-fg">{data?.clearance ? TEXT.clearanceLabels[data.clearance] : TEXT.notSet}</p>
        </div>
        <div className="flex flex-col gap-1">
          <p className="type-caption text-fg-muted">{TEXT.reviewDeadline}</p>
          <p className="type-body text-fg">{data?.reviewDays ? TEXT.days(data.reviewDays) : TEXT.notSet}</p>
        </div>
        <p className="type-caption text-fg">{TEXT.livePolicyNote}</p>
        <Link to={links.supervisionRule} className="type-label text-primary hover:underline">
          {TEXT.editRule}
        </Link>
      </Card>
    ),
  };
}

function ConfigForm({ programme, links }: { programme: ProgrammeView; links: InstitutionAdminLinks }) {
  const live = useLivePolicy(programme, links);
  const user = useCurrentUser();
  const toast = useToast();
  const save = useMutation(saveProgrammeConfig);
  const { conflict, capture, clear } = useConflict();
  const [config, setConfig] = useState<ProgrammeConfig>({
    active: programme.active,
    minimumSupervisors: programme.minimumSupervisors,
    examinerCount: programme.examinerCount ?? null,
    supervisorCategories: programme.supervisorCategories,
    internalReviewRequirement: programme.internalReviewRequirement,
    correctionReviewDays: programme.correctionReviewDays,
  });
  const [minimum, setMinimum] = useState(String(programme.minimumSupervisors || ''));
  const [days] = useState(String(programme.correctionReviewDays));
  const [examiners, setExaminers] = useState(programme.examinerCount ? String(programme.examinerCount) : '');
  const [errors, setErrors] = useState<{ minimum?: string; days?: string; categories?: string; examiners?: string }>({});

  const submit = async (version: number) => {
    const minimumValue = Number(minimum);
    const daysValue = Number(days);
    const examinerValue = examiners ? Number(examiners) : null;
    const next = {
      examiners: examinerValue === null || (Number.isInteger(examinerValue) && examinerValue >= 1 && examinerValue <= 20) ? undefined : TEXT.examinersError,
      minimum: Number.isInteger(minimumValue) && minimumValue >= 1 && minimumValue <= 5 ? undefined : TEXT.minimumError,
      days: Number.isInteger(daysValue) && daysValue >= 1 && daysValue <= 60 ? undefined : TEXT.daysError,
      categories: config.supervisorCategories.length > 0 ? undefined : TEXT.categoryError,
    };
    setErrors(next);
    if (next.minimum || next.days || next.categories || next.examiners) return;
    try {
      await save.mutate(user, programme.id, { ...config, minimumSupervisors: minimumValue, examinerCount: examinerValue, correctionReviewDays: daysValue }, version);
      clear();
      toast.success(TEXT.saved);
    } catch (caught) {
      if (!capture(caught)) throw caught;
    }
  };

  return (
    <>
      {programme.active && programme.minimumSupervisors === 0 && (
        <Panel tone="warning" icon title={TEXT.gapTitle} className="animate-rise">
          {TEXT.gapText}
        </Panel>
      )}
      <Card className="animate-rise">
        <DescriptionList
          items={[
            { label: TEXT.level, value: programme.level },
            { label: TEXT.department, value: programme.departmentName },
            { label: TEXT.code, value: programme.code },
            { label: TEXT.status, value: <Switch label={TEXT.activeToggle} checked={config.active} onChange={(active) => setConfig({ ...config, active })} /> },
          ]}
        />
      </Card>
      <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="flex flex-col gap-4">
          <CardHeader className="mb-0" title={TEXT.supervisionTitle} />
          <Input label={TEXT.expected} inputMode="numeric" size="md" value={minimum} error={errors.minimum} onChange={(e) => setMinimum(e.target.value.replace(/\D/g, ''))} containerClassName="max-w-48" />
          {live.categories}
          <p className="type-caption text-fg-muted">{TEXT.supervisionNote}</p>
          <Input
            label={TEXT.examiners}
            inputMode="numeric"
            size="md"
            placeholder={TEXT.examinersInherit}
            value={examiners}
            error={errors.examiners}
            onChange={(e) => setExaminers(e.target.value.replace(/\D/g, ''))}
            containerClassName="max-w-48"
          />
          <p className="type-caption text-fg-muted">{TEXT.examinersNote}</p>
        </Card>
        {live.policy}
      </div>
      <div className="flex justify-end">
        <Button loading={save.pending} onClick={() => void submit(programme.version)}>
          {TEXT.save}
        </Button>
      </div>
      <ConflictDialog text={IA_COMMON.conflict} conflict={conflict} onReview={clear} onRetry={() => void submit(programme.version)} retrying={save.pending} />
    </>
  );
}

/** Supervision and review rules for one programme. */
export function ProgrammeScreen({ programmeId, links }: ProgrammeScreenProps) {
  const programme = useProgramme(programmeId);

  return (
    <QueryView query={programme} loading={<SkeletonDetail />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: ACADEMIC_TEXT.title, to: links.academicSetup }, { label: PROGRAMMES_TEXT.title, to: links.programmes }, { label: item.name }]}
            title={item.name}
            description={TEXT.subtitle(item.departmentName)}
            actions={<StatusBadge tone={item.active ? 'success' : 'neutral'}>{item.active ? ACADEMIC_TEXT.active : ACADEMIC_TEXT.inactive}</StatusBadge>}
          />
          <ConfigForm programme={item} links={links} />
        </div>
      )}
    </QueryView>
  );
}
