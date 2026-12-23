import { useState } from 'react';
import { Button, Card, ConflictDialog, Input, PageHeader, Panel, QueryView, SkeletonDetail, Textarea } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useQuery } from '@/shared/hooks/useQuery';
import { useToast } from '@/shared/hooks/useToast';
import { staggerStyle } from '@/shared/utils/stagger';
import { getReminderRules, saveReminderRules, subscribeToReports, type ReminderRule, type ReminderRules } from '@/features/platform/institution-admin/api/reportsApi';
import { IA_COMMON } from '@/features/platform/institution-admin/content/common';
import { REMINDER_KINDS, REMINDERS_TEXT } from '@/features/platform/institution-admin/content/reports';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = REMINDERS_TEXT;
type DayField = Exclude<keyof ReminderRule, 'kind'>;
const FIELDS: { key: DayField; label: string }[] = [
  { key: 'beforeDueDays', label: TEXT.columns.before },
  { key: 'overdueRepeatDays', label: TEXT.columns.repeat },
  { key: 'escalateAfterDays', label: TEXT.columns.escalate },
  { key: 'stageAgeDays', label: TEXT.columns.age },
];
const MAX_DAYS = 365;

const isValid = (value: number | null) => value === null || (Number.isInteger(value) && value >= 1 && value <= MAX_DAYS);

function RulesForm({ data }: { data: ReminderRules }) {
  const toast = useToast();
  const save = useMutation(saveReminderRules);
  const { conflict, capture, clear } = useConflict();
  const [rules, setRules] = useState(data.rules);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string>();
  const invalid = rules.some((rule) => FIELDS.some((field) => !isValid(rule[field.key])));
  const empty = rules.every((rule) => FIELDS.every((field) => rule[field.key] === null));

  const setDays = (index: number, key: DayField, text: string) => {
    const digits = text.replace(/\D/g, '');
    setRules((current) => current.map((rule, position) => (position === index ? { ...rule, [key]: digits === '' ? null : Number(digits) } : rule)));
  };

  const submit = async () => {
    if (invalid) return;
    if (!reason.trim()) {
      setError(TEXT.reasonRequired);
      return;
    }
    setError(undefined);
    try {
      await save.mutate(rules, reason, data.revision);
      clear();
      setReason('');
      toast.success(TEXT.saved);
    } catch (caught) {
      if (!capture(caught)) throw caught;
    }
  };

  return (
    <>
      {empty && (
        <Panel tone="warning" icon className="animate-rise">
          {TEXT.none}
        </Panel>
      )}
      <Card className="flex animate-rise flex-col gap-1 p-0">
        <div className="hidden grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))] gap-3 border-b border-border px-5 py-3 type-label text-fg-muted md:grid">
          <span>{TEXT.columns.stage}</span>
          {FIELDS.map((field) => (
            <span key={field.key}>{field.label}</span>
          ))}
        </div>
        <ul className="stagger flex flex-col divide-y divide-border">
          {rules.map((rule, index) => (
            <li key={rule.kind} style={staggerStyle(index)} className="grid grid-cols-2 items-center gap-3 px-5 py-3 md:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))]">
              <span className="col-span-2 type-body-medium text-fg md:col-span-1">{REMINDER_KINDS[rule.kind]}</span>
              {FIELDS.map((field) => (
                <Input
                  key={field.key}
                  aria-label={`${REMINDER_KINDS[rule.kind]} · ${field.label}`}
                  label={<span className="md:sr-only">{field.label}</span>}
                  placeholder={TEXT.daysHint}
                  inputMode="numeric"
                  size="md"
                  value={rule[field.key] === null ? '' : String(rule[field.key])}
                  error={isValid(rule[field.key]) ? undefined : TEXT.invalid}
                  onChange={(e) => setDays(index, field.key, e.target.value)}
                />
              ))}
            </li>
          ))}
        </ul>
      </Card>
      <Card className="flex animate-rise flex-col gap-4">
        <Textarea label={TEXT.reason} placeholder={TEXT.reasonPlaceholder} rows={2} value={reason} error={error} onChange={(e) => setReason(e.target.value)} />
        <div className="flex justify-end">
          <Button loading={save.pending} disabled={invalid} onClick={() => void submit()}>
            {TEXT.save}
          </Button>
        </div>
      </Card>
      <ConflictDialog text={IA_COMMON.conflict} conflict={conflict} onReview={clear} onRetry={() => void submit()} retrying={save.pending} />
    </>
  );
}

/** Automatic reminder timing for each workflow stage. */
export function RemindersScreen({ links }: LinksProps) {
  const rules = useQuery('ia:reminders', getReminderRules, subscribeToReports);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader breadcrumbs={[{ label: TEXT.breadcrumb, to: links.workflows }, { label: TEXT.title }]} title={TEXT.title} description={TEXT.description} />
      <QueryView query={rules} loading={<SkeletonDetail />}>
        {(data) => <RulesForm key={data.revision ?? 0} data={data} />}
      </QueryView>
      <Panel size="sm">{TEXT.note}</Panel>
    </div>
  );
}
