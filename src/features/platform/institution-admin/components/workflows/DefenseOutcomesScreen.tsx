import { Card, Input, Panel, StatusBadge } from '@/shared/components/ui';
import type { BadgeTone } from '@/shared/components/ui/variants';
import type { DefenseOutcome, TenantPolicy } from '@/shared/types/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { OUTCOME_CATEGORY_LABELS, OUTCOMES_TEXT } from '@/features/platform/institution-admin/content/workflows';
import type { LinksProps } from '@/features/platform/institution-admin/types';
import { PolicyEditor } from './PolicyEditor';

const TEXT = OUTCOMES_TEXT;
type Outcomes = TenantPolicy['defenseOutcomes'];

const CATEGORY_TONES: Record<DefenseOutcome['category'], BadgeTone> = {
  completed: 'success',
  corrections: 'warning',
  redefense: 'danger',
};

const describe = (saved: Outcomes, draft: Outcomes) =>
  draft.flatMap((outcome) => {
    const before = saved.find((item) => item.id === outcome.id);
    return before && before.label !== outcome.label ? [`${before.label} → ${outcome.label}`] : [];
  });

const validate = (draft: Outcomes) => (draft.some((outcome) => outcome.label.trim() === '') ? TEXT.required : null);

/** Institution labels for defense outcomes. Categories stay fixed so routing is unchanged. */
export function DefenseOutcomesScreen({ links }: LinksProps) {
  return (
    <PolicyEditor links={links} section="defenseOutcomes" title={TEXT.title} description={TEXT.description} saveLabel={TEXT.save} describe={describe} validate={validate}>
      {({ draft, setDraft }) => (
        <>
          <div className="stagger flex flex-col gap-3">
            {draft.map((outcome, index) => (
              <Card key={outcome.id} style={staggerStyle(index)} className="grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center">
                <Input
                  label={TEXT.label}
                  size="md"
                  value={outcome.label}
                  error={outcome.label.trim() === '' ? TEXT.required : undefined}
                  onChange={(e) => setDraft(draft.map((item) => (item.id === outcome.id ? { ...item, label: e.target.value } : item)))}
                />
                <StatusBadge tone={CATEGORY_TONES[outcome.category]}>{OUTCOME_CATEGORY_LABELS[outcome.category]}</StatusBadge>
                <p className="type-caption text-fg-muted">{outcome.meaning}</p>
              </Card>
            ))}
          </div>
          <Panel tone="warning" icon>
            {TEXT.note}
          </Panel>
        </>
      )}
    </PolicyEditor>
  );
}
