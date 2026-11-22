import { Card, CardHeader, Panel, Select } from '@/shared/components/ui';
import type { CorrectionRoute, TenantPolicy } from '@/shared/types/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { CORRECTION_ROUTE_LABELS, ROUTING_TEXT } from '@/features/platform/institution-admin/content/workflows';
import type { LinksProps } from '@/features/platform/institution-admin/types';
import { PolicyEditor } from './PolicyEditor';

const TEXT = ROUTING_TEXT;
type Routing = TenantPolicy['correctionRouting'];
const RECOMMENDATIONS = Object.keys(TEXT.recommendations) as (keyof Routing)[];
const ROUTE_OPTIONS = (Object.keys(CORRECTION_ROUTE_LABELS) as CorrectionRoute[]).map((value) => ({ value, label: CORRECTION_ROUTE_LABELS[value] }));

const describe = (saved: Routing, draft: Routing) =>
  RECOMMENDATIONS.filter((key) => saved[key] !== draft[key]).map(
    (key) => `${TEXT.recommendations[key]}: ${CORRECTION_ROUTE_LABELS[saved[key]]} → ${CORRECTION_ROUTE_LABELS[draft[key]]}`,
  );

/** Default correction route for each external recommendation. */
export function CorrectionRoutingScreen({ links }: LinksProps) {
  return (
    <PolicyEditor links={links} section="correctionRouting" title={TEXT.title} description={TEXT.description} saveLabel={TEXT.save} describe={describe}>
      {({ draft, setDraft, saved }) => (
        <>
          <Panel tone="info" icon title={TEXT.principleTitle}>
            {TEXT.principleText}
          </Panel>
          <Card padding="none">
            <div className="p-5 pb-2">
              <CardHeader className="mb-0" title={TEXT.sectionTitle} />
            </div>
            <div className="stagger flex flex-col">
              {RECOMMENDATIONS.map((key, index) => (
                <div key={key} style={staggerStyle(index)} className="grid grid-cols-1 items-center gap-3 border-t border-border px-5 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)]">
                  <div className="flex min-w-0 flex-col">
                    <p className="type-body-medium text-fg">{TEXT.recommendations[key]}</p>
                    {saved[key] !== draft[key] && <p className="animate-rise type-caption text-warning">{CORRECTION_ROUTE_LABELS[saved[key]]}</p>}
                  </div>
                  <Select
                    aria-label={TEXT.recommendations[key]}
                    size="md"
                    options={ROUTE_OPTIONS}
                    value={draft[key]}
                    onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </Card>
          <Panel size="sm">{TEXT.note}</Panel>
        </>
      )}
    </PolicyEditor>
  );
}
