import { Button, Card, CardHeader, Input, Panel, StatusBadge, Switch } from '@/shared/components/ui';
import type { BadgeTone } from '@/shared/components/ui/variants';
import type { DefenseOutcome, DefenseRules, TenantPolicy } from '@/shared/types/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { OUTCOME_CATEGORY_LABELS, OUTCOMES_TEXT } from '@/features/platform/institution-admin/content/workflows';
import type { LinksProps } from '@/features/platform/institution-admin/types';
import { PolicyEditor } from './PolicyEditor';

const TEXT = OUTCOMES_TEXT;
type Defense = TenantPolicy['defenseOutcomes'];

const CATEGORY_TONES: Record<DefenseOutcome['category'], BadgeTone> = {
  completed: 'success',
  corrections: 'warning',
  redefense: 'danger',
  failed: 'danger',
};

/** Starting values offered when the institution has no defense rules yet. The admin reviews them before saving. */
const STARTING_RULES: DefenseRules = {
  panelRequired: true,
  minimumPanelMembers: 3,
  minimumPresentMembers: 3,
  officialReportRequired: true,
  reDefenseAllowed: true,
  reDefenseMaximumAttempts: 2,
  reDefenseClearanceRequired: true,
};

const yesNo = (value: boolean) => (value ? TEXT.yes : TEXT.no);

const describeRules = (before: DefenseRules | null, after: DefenseRules | null): string[] => {
  if (!after) return [];
  if (!before) return [TEXT.rulesSet];
  const changes: string[] = [];
  if (before.panelRequired !== after.panelRequired) changes.push(`${TEXT.panelRequired}: ${yesNo(after.panelRequired)}`);
  if (before.minimumPanelMembers !== after.minimumPanelMembers) changes.push(`${TEXT.panelMembers}: ${before.minimumPanelMembers} → ${after.minimumPanelMembers}`);
  if (before.minimumPresentMembers !== after.minimumPresentMembers) changes.push(`${TEXT.presentMembers}: ${before.minimumPresentMembers} → ${after.minimumPresentMembers}`);
  if (before.officialReportRequired !== after.officialReportRequired) changes.push(`${TEXT.officialReport}: ${yesNo(after.officialReportRequired)}`);
  if (before.reDefenseAllowed !== after.reDefenseAllowed) changes.push(`${TEXT.reDefenseAllowed}: ${yesNo(after.reDefenseAllowed)}`);
  if (before.reDefenseMaximumAttempts !== after.reDefenseMaximumAttempts) changes.push(`${TEXT.maximumAttempts}: ${after.reDefenseMaximumAttempts ?? TEXT.noLimit}`);
  if (before.reDefenseClearanceRequired !== after.reDefenseClearanceRequired) changes.push(`${TEXT.clearanceRequired}: ${yesNo(after.reDefenseClearanceRequired)}`);
  return changes;
};

const describe = (saved: Defense, draft: Defense) => [
  ...describeRules(saved.rules, draft.rules),
  ...draft.outcomes.flatMap((outcome) => {
    const before = saved.outcomes.find((item) => item.id === outcome.id);
    return before && before.label !== outcome.label ? [`${before.label} → ${outcome.label}`] : [];
  }),
];

const validate = (draft: Defense) => {
  if (draft.outcomes.some((outcome) => outcome.label.trim() === '')) return TEXT.required;
  if (!draft.rules) return TEXT.rulesMissing;
  if (draft.rules.minimumPresentMembers > draft.rules.minimumPanelMembers) return TEXT.presentTooHigh;
  return null;
};

const count = (value: string, max: number) => Math.min(max, Number(value.replace(/\D/g, '') || 0));

function RulesCard({ rules, onChange }: { rules: DefenseRules | null; onChange: (rules: DefenseRules) => void }) {
  if (!rules) {
    return (
      <Panel tone="warning" icon title={TEXT.rulesMissingTitle} actions={<Button variant="secondary" onClick={() => onChange(STARTING_RULES)}>{TEXT.setUpRules}</Button>}>
        {TEXT.rulesMissingText}
      </Panel>
    );
  }
  const set = (patch: Partial<DefenseRules>) => onChange({ ...rules, ...patch });
  return (
    <Card className="flex flex-col gap-4">
      <CardHeader className="mb-0" title={TEXT.rulesTitle} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Switch label={TEXT.panelRequired} checked={rules.panelRequired} onChange={(panelRequired) => set({ panelRequired })} />
        <Switch label={TEXT.officialReport} checked={rules.officialReportRequired} onChange={(officialReportRequired) => set({ officialReportRequired })} />
        <Input label={TEXT.panelMembers} inputMode="numeric" size="md" value={String(rules.minimumPanelMembers)} onChange={(e) => set({ minimumPanelMembers: count(e.target.value, 30) })} containerClassName="max-w-48" />
        <Input label={TEXT.presentMembers} inputMode="numeric" size="md" value={String(rules.minimumPresentMembers)} onChange={(e) => set({ minimumPresentMembers: count(e.target.value, 30) })} containerClassName="max-w-48" />
        <Switch label={TEXT.reDefenseAllowed} checked={rules.reDefenseAllowed} onChange={(reDefenseAllowed) => set({ reDefenseAllowed })} />
        <Switch label={TEXT.clearanceRequired} checked={rules.reDefenseClearanceRequired} onChange={(reDefenseClearanceRequired) => set({ reDefenseClearanceRequired })} />
        {rules.reDefenseAllowed && (
          <Input
            label={TEXT.maximumAttempts}
            hint={TEXT.maximumAttemptsHint}
            inputMode="numeric"
            size="md"
            value={rules.reDefenseMaximumAttempts === null ? '' : String(rules.reDefenseMaximumAttempts)}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, '');
              set({ reDefenseMaximumAttempts: digits === '' ? null : Math.max(2, count(digits, 20)) });
            }}
            containerClassName="max-w-48"
          />
        )}
      </div>
    </Card>
  );
}

/** Institution defense rules and outcome labels. Outcome categories stay fixed so routing is unchanged. */
export function DefenseOutcomesScreen({ links }: LinksProps) {
  return (
    <PolicyEditor links={links} section="defenseOutcomes" title={TEXT.title} description={TEXT.description} saveLabel={TEXT.save} describe={describe} validate={validate}>
      {({ draft, setDraft }) => (
        <>
          <RulesCard rules={draft.rules} onChange={(rules) => setDraft({ ...draft, rules })} />
          <div className="stagger flex flex-col gap-3">
            {draft.outcomes.map((outcome, index) => (
              <Card key={outcome.id} style={staggerStyle(index)} className="grid grid-cols-1 items-start gap-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-center">
                <Input
                  label={TEXT.label}
                  size="md"
                  value={outcome.label}
                  error={outcome.label.trim() === '' ? TEXT.required : undefined}
                  onChange={(e) => setDraft({ ...draft, outcomes: draft.outcomes.map((item) => (item.id === outcome.id ? { ...item, label: e.target.value } : item)) })}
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
