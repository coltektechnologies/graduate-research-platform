import { Card, Input, Panel, Select } from '@/shared/components/ui';
import type { TenantPolicy } from '@/shared/types/platform';
import { TERMINOLOGY_TEXT } from '@/features/platform/institution-admin/content/workflows';
import type { LinksProps } from '@/features/platform/institution-admin/types';
import { PolicyEditor } from './PolicyEditor';
import { APP_CONFIG } from '@/shared/config/app';

const TEXT = TERMINOLOGY_TEXT;
type Terminology = TenantPolicy['terminology'];
const FIELDS = Object.keys(TEXT.fields) as (keyof Terminology)[];
/** The backend stores the school and external examiner labels only. */
const TEXT_FIELDS = APP_CONFIG.useMocks ? FIELDS.filter((field) => field !== 'externalExaminer' && field !== 'school') : [];

const toOptions = (values: readonly string[], current: string) =>
  [...new Set([...values, current])].map((value) => ({ value, label: value }));

const describe = (saved: Terminology, draft: Terminology) =>
  FIELDS.filter((field) => saved[field] !== draft[field]).map((field) => `${TEXT.fields[field]}: ${saved[field]} → ${draft[field]}`);

const validate = (draft: Terminology) => (FIELDS.some((field) => draft[field].trim() === '') ? TEXT.required : null);

/** Institution-facing labels for external academics and hierarchy levels. */
export function TerminologyScreen({ links }: LinksProps) {
  return (
    <PolicyEditor links={links} section="terminology" title={TEXT.title} description={TEXT.description} saveLabel={TEXT.save} describe={describe} validate={validate}>
      {({ draft, setDraft }) => (
        <>
          <Card className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Select
                label={TEXT.fields.externalExaminer}
                size="md"
                options={toOptions(TEXT.externalOptions, draft.externalExaminer)}
                value={draft.externalExaminer}
                onChange={(e) => setDraft({ ...draft, externalExaminer: e.target.value })}
              />
              <Select
                label={TEXT.fields.school}
                size="md"
                options={toOptions(TEXT.schoolOptions, draft.school)}
                value={draft.school}
                onChange={(e) => setDraft({ ...draft, school: e.target.value })}
              />
              {TEXT_FIELDS.map((field) => (
                <Input
                  key={field}
                  label={TEXT.fields[field]}
                  size="md"
                  value={draft[field]}
                  error={draft[field].trim() === '' ? TEXT.required : undefined}
                  onChange={(e) => setDraft({ ...draft, [field]: e.target.value })}
                />
              ))}
            </div>
          </Card>
          <Panel tone="info" title={TEXT.previewTitle}>
            <span key={draft.externalExaminer} className="animate-rise inline-block">
              {TEXT.preview(draft.externalExaminer)}
            </span>
          </Panel>
        </>
      )}
    </PolicyEditor>
  );
}
