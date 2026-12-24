import { Card, CardHeader, Select, Switch } from '@/shared/components/ui';
import type { RepositoryVisibility, TenantPolicy } from '@/shared/types/platform';
import { REPOSITORY_TEXT, VISIBILITY_DESCRIPTIONS, VISIBILITY_LABELS } from '@/features/platform/institution-admin/content/workflows';
import type { LinksProps } from '@/features/platform/institution-admin/types';
import { PolicyEditor } from './PolicyEditor';

const TEXT = REPOSITORY_TEXT;
type Repository = TenantPolicy['repository'];
const MODES = Object.keys(VISIBILITY_LABELS) as RepositoryVisibility[];

const embargoLabel = (months: number) => (months === 0 ? TEXT.embargoNone : TEXT.months(months));

const describe = (saved: Repository, draft: Repository) => {
  const changes: string[] = [];
  if (saved.defaultVisibility !== draft.defaultVisibility) {
    changes.push(`${TEXT.defaultTitle}: ${VISIBILITY_LABELS[saved.defaultVisibility]} → ${VISIBILITY_LABELS[draft.defaultVisibility]}`);
  }
  MODES.filter((mode) => saved.enabled[mode] !== draft.enabled[mode]).forEach((mode) =>
    changes.push(`${VISIBILITY_LABELS[mode]}: ${saved.enabled[mode] ? TEXT.enabled : TEXT.disabled} → ${draft.enabled[mode] ? TEXT.enabled : TEXT.disabled}`),
  );
  if (saved.embargoDefaultMonths !== draft.embargoDefaultMonths) {
    changes.push(`${TEXT.embargoLabel}: ${embargoLabel(saved.embargoDefaultMonths)} → ${embargoLabel(draft.embargoDefaultMonths)}`);
  }
  return changes;
};

const validate = (draft: Repository) => (draft.enabled[draft.defaultVisibility] ? null : TEXT.defaultMustBeEnabled);

/** Default repository visibility, allowed modes and embargo length. */
export function RepositoryDefaultsScreen({ links }: LinksProps) {
  return (
    <PolicyEditor links={links} section="repository" title={TEXT.title} description={TEXT.description} saveLabel={TEXT.save} describe={describe} validate={validate}>
      {({ draft, setDraft, readOnly }) => (
        <>
          <Card className="flex flex-col gap-3 border-info/20 bg-info-soft">
            <CardHeader className="mb-0" title={TEXT.defaultTitle} />
            <Select
              aria-label={TEXT.defaultTitle}
              containerClassName="md:max-w-md"
              options={MODES.filter((mode) => draft.enabled[mode]).map((mode) => ({ value: mode, label: VISIBILITY_LABELS[mode] }))}
              value={draft.defaultVisibility}
              disabled={readOnly}
              hint={TEXT.defaultHint}
              onChange={(e) => setDraft({ ...draft, defaultVisibility: e.target.value })}
            />
          </Card>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="flex flex-col gap-4">
              <CardHeader className="mb-0" title={TEXT.modesTitle} />
              {MODES.map((mode) => (
                <div key={mode} className="flex flex-col gap-1">
                  <Switch
                    label={VISIBILITY_LABELS[mode]}
                    checked={draft.enabled[mode]}
                    disabled={readOnly || draft.defaultVisibility === mode}
                    onChange={(checked) => setDraft({ ...draft, enabled: { ...draft.enabled, [mode]: checked } })}
                  />
                  <p className="type-caption text-fg-muted">{VISIBILITY_DESCRIPTIONS[mode]}</p>
                </div>
              ))}
            </Card>
            <Card className="flex flex-col gap-4">
              <CardHeader className="mb-0" title={TEXT.embargoTitle} />
              <Select
                label={TEXT.embargoLabel}
                size="md"
                options={TEXT.embargoOptions.map((months) => ({ value: String(months), label: embargoLabel(months) }))}
                value={String(draft.embargoDefaultMonths)}
                disabled={readOnly}
                onChange={(e) => setDraft({ ...draft, embargoDefaultMonths: Number(e.target.value) })}
              />
            </Card>
          </div>
        </>
      )}
    </PolicyEditor>
  );
}
