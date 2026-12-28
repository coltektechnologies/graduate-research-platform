import { useState } from 'react';
import { VersionConflictError } from '@/shared/utils/conflict';
import { ApiError } from '@/shared/api';
import { Button, Card, Input, PageHeader, Panel, QueryView, Select, SkeletonDetail, Textarea } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { saveExaminerRule, saveSupervisionRule, type ClearanceMode, type SupervisionRule } from '@/features/platform/institution-admin/api/live';
import { SUPERVISION_RULE_TEXT as TEXT } from '@/features/platform/institution-admin/content/workflows';
import { useProgrammes, useSupervisionRule } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const toNumber = (value: string) => (value.trim() === '' ? NaN : Number(value));

function RuleForm({ rule, onSaved }: { rule: SupervisionRule; onSaved: () => void }) {
  const toast = useToast();
  const [required, setRequired] = useState(String(rule.requiredSupervisorCount ?? 1));
  const [primary, setPrimary] = useState(String(rule.primaryMinimum ?? 1));
  const [co, setCo] = useState(String(rule.coSupervisorMinimum ?? 0));
  const [clearance, setClearance] = useState<ClearanceMode>(rule.clearance ?? 'designated_primary_supervisor');
  const [reason, setReason] = useState('');
  const [problem, setProblem] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const count = toNumber(required);
    const primaryMin = toNumber(primary);
    const coMin = toNumber(co);
    if (!Number.isInteger(count) || count < 1) return setProblem(TEXT.invalidCount);
    if (![0, 1].includes(primaryMin) || !Number.isInteger(coMin) || coMin < 0 || primaryMin + coMin > count) return setProblem(TEXT.invalidMix);
    if (!reason.trim()) return setProblem(TEXT.reasonRequired);
    setProblem('');
    setSaving(true);
    try {
      await saveSupervisionRule({ requiredSupervisorCount: count, primaryMinimum: primaryMin, coSupervisorMinimum: coMin, clearance }, reason, rule.revision);
      toast.success(TEXT.saved);
      setReason('');
      onSaved();
    } catch (error) {
      const stale = (error instanceof ApiError && error.status === 409) || error instanceof VersionConflictError;
      setProblem(stale ? TEXT.conflict : error instanceof Error ? error.message : String(error));
      if (stale) onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Input type="number" min={1} label={TEXT.required} value={required} onChange={(event) => setRequired(event.target.value)} />
        <Input type="number" min={0} max={1} label={TEXT.primary} hint={TEXT.primaryHint} value={primary} onChange={(event) => setPrimary(event.target.value)} />
        <Input type="number" min={0} label={TEXT.co} value={co} onChange={(event) => setCo(event.target.value)} />
      </div>
      <Select
        label={TEXT.clearance}
        value={clearance}
        onChange={(event) => setClearance(event.target.value)}
        options={TEXT.clearanceOptions.map((option) => ({ ...option }))}
      />
      <Textarea label={TEXT.reason} hint={TEXT.reasonHint} rows={2} maxLength={240} value={reason} onChange={(event) => setReason(event.target.value)} />
      {problem && (
        <p role="alert" className="text-caption text-danger">
          {problem}
        </p>
      )}
      <div className="flex justify-end">
        <Button onClick={() => void save()} loading={saving}>
          {TEXT.save}
        </Button>
      </div>
    </Card>
  );
}

/** How many external examiners a thesis needs: institution default and per-qualification overrides. */
function ExaminerForm({ rule, onSaved }: { rule: SupervisionRule; onSaved: () => void }) {
  const toast = useToast();
  const programmes = useProgrammes().data ?? [];
  const levels = [...new Set([...programmes.map((item) => item.level as string), ...Object.keys(rule.examinerOverrides)])].sort();
  const [fallback, setFallback] = useState(rule.examinerDefault ? String(rule.examinerDefault) : '');
  const [overrides, setOverrides] = useState<Record<string, string>>(
    Object.fromEntries(Object.entries(rule.examinerOverrides).map(([level, count]) => [level, String(count)])),
  );
  const [reason, setReason] = useState('');
  const [problem, setProblem] = useState('');
  const [saving, setSaving] = useState(false);
  const valid = (value: string) => value === '' || (Number.isInteger(Number(value)) && Number(value) >= 1 && Number(value) <= 20);

  const save = async () => {
    if (![fallback, ...Object.values(overrides)].every(valid)) return setProblem(TEXT.examiners.invalid);
    setProblem('');
    setSaving(true);
    try {
      const qualificationOverrides = Object.fromEntries(
        Object.entries(overrides)
          .filter(([, value]) => value !== '')
          .map(([level, value]) => [level, Number(value)]),
      );
      await saveExaminerRule({ institutionDefault: fallback ? Number(fallback) : null, qualificationOverrides }, reason, rule.revision);
      toast.success(TEXT.examiners.saved);
      setReason('');
      onSaved();
    } catch (error) {
      const stale = (error instanceof ApiError && error.status === 409) || error instanceof VersionConflictError;
      setProblem(stale ? TEXT.conflict : error instanceof Error ? error.message : String(error));
      if (stale) onSaved();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <div>
        <h2 className="text-body font-semibold text-fg">{TEXT.examiners.title}</h2>
        <p className="mt-1 text-caption text-fg-muted">{TEXT.examiners.description}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          inputMode="numeric"
          label={TEXT.examiners.institutionDefault}
          placeholder={TEXT.examiners.notSet}
          value={fallback}
          onChange={(event) => setFallback(event.target.value.replace(/\D/g, ''))}
        />
        {levels.map((level) => (
          <Input
            key={level}
            inputMode="numeric"
            label={TEXT.examiners.forLevel(level)}
            placeholder={TEXT.examiners.useDefault}
            value={overrides[level] ?? ''}
            onChange={(event) => setOverrides({ ...overrides, [level]: event.target.value.replace(/\D/g, '') })}
          />
        ))}
      </div>
      <Textarea label={TEXT.reason} hint={TEXT.examiners.reasonHint} rows={2} maxLength={240} value={reason} onChange={(event) => setReason(event.target.value)} />
      {problem && (
        <p role="alert" className="text-caption text-danger">
          {problem}
        </p>
      )}
      <div className="flex justify-end">
        <Button onClick={() => void save()} loading={saving}>
          {TEXT.examiners.save}
        </Button>
      </div>
    </Card>
  );
}

/** Institution-wide supervisor team rule, read and written from the live configuration. */
export function SupervisionRuleScreen({ links }: LinksProps) {
  const rule = useSupervisionRule();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} breadcrumbs={[{ label: TEXT.back, to: links.workflows }, { label: TEXT.title }]} />
      <QueryView query={rule} loading={<SkeletonDetail />}>
        {(data) => (
          <>
            {data.requiredSupervisorCount === null && (
              <Panel tone="warning" size="sm">
                {TEXT.notSet}
              </Panel>
            )}
            <RuleForm key={data.revision ?? 'new'} rule={data} onSaved={rule.refetch} />
            <ExaminerForm key={`examiners-${data.revision ?? 'new'}`} rule={data} onSaved={rule.refetch} />
          </>
        )}
      </QueryView>
    </div>
  );
}
