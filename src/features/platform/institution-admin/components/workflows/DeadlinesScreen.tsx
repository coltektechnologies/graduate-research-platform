import { useState } from 'react';
import { Card, CardHeader, Input, Panel, StatusBadge } from '@/shared/components/ui';
import type { TenantPolicy } from '@/shared/types/platform';
import { DEADLINES_TEXT } from '@/features/platform/institution-admin/content/workflows';
import type { LinksProps } from '@/features/platform/institution-admin/types';
import { PolicyEditor } from './PolicyEditor';
import { APP_CONFIG } from '@/shared/config/app';

const TEXT = DEADLINES_TEXT;
type Deadlines = TenantPolicy['deadlines'];
type DayField = keyof typeof TEXT.fields;
/** The backend stores the internal review timing only. */
const MOCK_ONLY = APP_CONFIG.useMocks;
const DAY_FIELDS = (Object.keys(TEXT.fields) as DayField[]).filter((field) => MOCK_ONLY || field === 'internalReviewDays');
const MIN_DAYS = 1;
const MAX_DAYS = 120;

const isValidDays = (value: number) => Number.isInteger(value) && value >= MIN_DAYS && value <= MAX_DAYS;

const describe = (saved: Deadlines, draft: Deadlines) => {
  const changes = DAY_FIELDS.filter((field) => saved[field] !== draft[field]).map((field) =>
    TEXT.change(TEXT.fields[field], saved[field], draft[field]),
  );
  if (saved.overdueEveryDays !== draft.overdueEveryDays) changes.push(TEXT.overdueChange(saved.overdueEveryDays, draft.overdueEveryDays));
  return changes;
};

const validate = (draft: Deadlines) =>
  [...DAY_FIELDS.map((field) => draft[field]), draft.overdueEveryDays].every(isValidDays) ? null : TEXT.invalid;

interface DaysInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
}

function DaysInput({ label, value, onChange }: DaysInputProps) {
  const [text, setText] = useState(String(value));
  const invalid = !isValidDays(Number(text));

  return (
    <Input
      label={label}
      size="md"
      inputMode="numeric"
      value={text}
      hint={invalid ? undefined : TEXT.days(value)}
      error={invalid ? TEXT.invalid : undefined}
      onChange={(e) => {
        const next = e.target.value.replace(/\D/g, '');
        setText(next);
        onChange(next === '' ? 0 : Number(next));
      }}
    />
  );
}

/** Default timing for review queues, reminders and overdue escalation. */
export function DeadlinesScreen({ links }: LinksProps) {
  return (
    <PolicyEditor links={links} section="deadlines" title={TEXT.title} description={TEXT.description} saveLabel={TEXT.save} describe={describe} validate={validate}>
      {({ draft, setDraft }) => (
        <>
          <Card>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {DAY_FIELDS.map((field) => (
                <DaysInput key={field} label={TEXT.fields[field]} value={draft[field]} onChange={(value) => setDraft({ ...draft, [field]: value })} />
              ))}
            </div>
          </Card>
          {MOCK_ONLY && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="flex flex-col gap-4">
              <CardHeader className="mb-0" title={TEXT.remindersTitle} />
              <div className="flex flex-wrap gap-2">
                {draft.reminderDays.map((day) => (
                  <StatusBadge key={day} tone="info">
                    {TEXT.reminderBefore(day)}
                  </StatusBadge>
                ))}
                <StatusBadge key={draft.overdueEveryDays} tone="warning" className="animate-pop-in">
                  {TEXT.overdueText(draft.overdueEveryDays)}
                </StatusBadge>
              </div>
              <DaysInput label={TEXT.overdueEvery} value={draft.overdueEveryDays} onChange={(overdueEveryDays) => setDraft({ ...draft, overdueEveryDays })} />
            </Card>
            <Panel tone="warning" icon title={TEXT.escalationTitle} className="self-start">
              {TEXT.escalationText}
            </Panel>
          </div>
          )}
        </>
      )}
    </PolicyEditor>
  );
}
