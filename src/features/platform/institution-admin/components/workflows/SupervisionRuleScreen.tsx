import { useState } from 'react';
import { VersionConflictError } from '@/shared/utils/conflict';
import { ApiError } from '@/shared/api';
import { Button, Card, Input, PageHeader, Panel, QueryView, Select, SkeletonDetail, Textarea } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { saveSupervisionRule, type ClearanceMode, type SupervisionRule } from '@/features/platform/institution-admin/api/live';
import { SUPERVISION_RULE_TEXT as TEXT } from '@/features/platform/institution-admin/content/workflows';
import { useSupervisionRule } from '@/features/platform/institution-admin/hooks';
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
          </>
        )}
      </QueryView>
    </div>
  );
}
