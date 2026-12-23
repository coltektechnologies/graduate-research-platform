import { useState } from 'react';
import { Button, Card, CardHeader, ConflictDialog, DescriptionList, Input, PageHeader, Panel, QueryView, Select, SkeletonDetail, StatusBadge, Switch } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { Programme } from '@/shared/types/platform';
import { cn } from '@/shared/utils/cn';
import { saveProgrammeConfig, type ProgrammeConfig, type ProgrammeView } from '@/features/platform/institution-admin/api/academicApi';
import { ACADEMIC_TEXT, PROGRAMME_TEXT, PROGRAMMES_TEXT, REVIEW_REQUIREMENT_LABELS, SUPERVISOR_CATEGORY_LABELS } from '@/features/platform/institution-admin/content/academic';
import { IA_COMMON } from '@/features/platform/institution-admin/content/common';
import { useProgramme } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';
import { APP_CONFIG } from '@/shared/config/app';

/** Review rules and supervisor categories live in the institution configuration on the backend. */
const MOCK_ONLY = APP_CONFIG.useMocks;

const TEXT = PROGRAMME_TEXT;
const CATEGORIES = Object.keys(SUPERVISOR_CATEGORY_LABELS) as Programme['supervisorCategories'];

export interface ProgrammeScreenProps extends LinksProps {
  programmeId: string;
}

function ConfigForm({ programme }: { programme: ProgrammeView }) {
  const user = useCurrentUser();
  const toast = useToast();
  const save = useMutation(saveProgrammeConfig);
  const { conflict, capture, clear } = useConflict();
  const [config, setConfig] = useState<ProgrammeConfig>({
    active: programme.active,
    minimumSupervisors: programme.minimumSupervisors,
    supervisorCategories: programme.supervisorCategories,
    internalReviewRequirement: programme.internalReviewRequirement,
    correctionReviewDays: programme.correctionReviewDays,
  });
  const [minimum, setMinimum] = useState(String(programme.minimumSupervisors || ''));
  const [days, setDays] = useState(String(programme.correctionReviewDays));
  const [errors, setErrors] = useState<{ minimum?: string; days?: string; categories?: string }>({});

  const toggleCategory = (category: Programme['supervisorCategories'][number]) =>
    setConfig((current) => ({
      ...current,
      supervisorCategories: current.supervisorCategories.includes(category)
        ? current.supervisorCategories.filter((item) => item !== category)
        : [...current.supervisorCategories, category],
    }));

  const submit = async (version: number) => {
    const minimumValue = Number(minimum);
    const daysValue = Number(days);
    const next = {
      minimum: Number.isInteger(minimumValue) && minimumValue >= 1 && minimumValue <= 5 ? undefined : TEXT.minimumError,
      days: Number.isInteger(daysValue) && daysValue >= 1 && daysValue <= 60 ? undefined : TEXT.daysError,
      categories: config.supervisorCategories.length > 0 ? undefined : TEXT.categoryError,
    };
    setErrors(next);
    if (next.minimum || next.days || next.categories) return;
    try {
      await save.mutate(user, programme.id, { ...config, minimumSupervisors: minimumValue, correctionReviewDays: daysValue }, version);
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
        <Card className={cn('flex flex-col gap-4', !MOCK_ONLY && 'lg:col-span-2')}>
          <CardHeader className="mb-0" title={TEXT.supervisionTitle} />
          <Input label={TEXT.minimum} inputMode="numeric" size="md" value={minimum} error={errors.minimum} onChange={(e) => setMinimum(e.target.value.replace(/\D/g, ''))} containerClassName="max-w-48" />
          {MOCK_ONLY && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 type-label text-fg">{TEXT.categories}</legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => {
                const checked = config.supervisorCategories.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleCategory(category)}
                    className={cn(
                      'rounded-pill border px-3 py-1.5 type-label transition-[background-color,border-color,transform] duration-150 active:scale-95',
                      checked ? 'border-primary/30 bg-primary-soft text-primary' : 'border-border bg-surface text-fg-muted hover:border-border-strong',
                    )}
                  >
                    {SUPERVISOR_CATEGORY_LABELS[category]}
                  </button>
                );
              })}
            </div>
            <p className={cn('type-caption', errors.categories ? 'text-danger' : 'text-fg-muted')}>{errors.categories ?? TEXT.categoriesHint}</p>
          </fieldset>
          )}
          <p className="type-caption text-fg-muted">{TEXT.supervisionNote}</p>
        </Card>
        {MOCK_ONLY && (
        <Card className="flex flex-col gap-4 border-info/20 bg-info-soft">
          <CardHeader className="mb-0" title={<span className="text-info">{TEXT.policyTitle}</span>} />
          <Select
            label={TEXT.reviewRequirement}
            size="md"
            options={(Object.keys(REVIEW_REQUIREMENT_LABELS) as Programme['internalReviewRequirement'][]).map((value) => ({ value, label: REVIEW_REQUIREMENT_LABELS[value] }))}
            value={config.internalReviewRequirement}
            onChange={(e) => setConfig({ ...config, internalReviewRequirement: e.target.value })}
          />
          <Input label={TEXT.correctionDays} inputMode="numeric" size="md" value={days} error={errors.days} onChange={(e) => setDays(e.target.value.replace(/\D/g, ''))} containerClassName="max-w-48" />
          <p className="type-caption text-fg-muted">{TEXT.policyNote}</p>
        </Card>
        )}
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
          <ConfigForm programme={item} />
        </div>
      )}
    </QueryView>
  );
}
