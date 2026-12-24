import { Link } from 'react-router-dom';
import type { IconName } from '@/shared/components/icons';
import { Card, IconTile, PageHeader, Panel, QueryView, SkeletonCards, StatusBadge } from '@/shared/components/ui';
import { staggerStyle } from '@/shared/utils/stagger';
import { WORKFLOWS_TEXT } from '@/features/platform/institution-admin/content/workflows';
import { usePolicy } from '@/features/platform/institution-admin/hooks';
import { isPolicySectionAvailable } from '@/features/platform/institution-admin/api/policyApi';
import type { InstitutionAdminLinks, LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = WORKFLOWS_TEXT;

type CardId = keyof typeof TEXT.cards;

const CARDS: { id: CardId; icon: IconName; link: keyof InstitutionAdminLinks }[] = [
  { id: 'supervision', icon: 'userCheck', link: 'supervisionRule' },
  { id: 'terminology', icon: 'tag', link: 'terminology' },
  { id: 'deadlines', icon: 'calendarClock', link: 'deadlines' },
  { id: 'correctionRouting', icon: 'route', link: 'correctionRouting' },
  { id: 'defenseOutcomes', icon: 'stamp', link: 'defenseOutcomes' },
  { id: 'repositoryDefaults', icon: 'library', link: 'repositoryDefaults' },
  { id: 'branding', icon: 'palette', link: 'branding' },
  { id: 'reminders', icon: 'notifications', link: 'reminders' },
];

/** Entry point to the institution's supported workflow and policy settings. */
export function WorkflowsScreen({ links }: LinksProps) {
  const policy = usePolicy();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <QueryView query={policy} loading={<SkeletonCards count={6} className="xl:grid-cols-3" />}>
        {(data) => (
          <div className="flex flex-col gap-5">
            <div className="stagger grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {CARDS.map((card, index) => (
                <Card
                  key={card.id}
                  as={Link}
                  {...{ to: links[card.link] as string }}
                  style={staggerStyle(index)}
                  interactive
                  className="flex flex-col gap-3 hover:-translate-y-0.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <IconTile icon={card.icon} size="sm" />
                    {card.id !== 'reminders' && card.id !== 'supervision' && !isPolicySectionAvailable(card.id) && (
                      <StatusBadge size="sm" tone="neutral">{TEXT.needsBackend}</StatusBadge>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-1">
                    <p className="type-card-heading text-fg">{TEXT.cards[card.id].title}</p>
                    <p className="type-caption text-fg-muted">{TEXT.cards[card.id].text}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 type-label text-primary">
                    {TEXT.configure}
                  </span>
                </Card>
              ))}
            </div>
            <Panel size="sm">{TEXT.note}</Panel>
            <p className="type-caption text-fg-muted">{TEXT.version(data.version)}</p>
          </div>
        )}
      </QueryView>
    </div>
  );
}
