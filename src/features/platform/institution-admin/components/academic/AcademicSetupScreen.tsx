import { Link } from 'react-router-dom';
import type { IconName } from '@/shared/components/icons';
import { Card, IconTile, PageHeader, Panel, QueryView, SkeletonCards } from '@/shared/components/ui';
import { useCountUp } from '@/shared/hooks/useCountUp';
import { formatNumber } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { ACADEMIC_TEXT } from '@/features/platform/institution-admin/content/academic';
import { useAcademicOverview } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = ACADEMIC_TEXT;

function Count({ value }: { value: number }) {
  return <>{formatNumber(useCountUp(value))}</>;
}

/** Entry point to the institution's academic structure and calendar. */
export function AcademicSetupScreen({ links }: LinksProps) {
  const overview = useAcademicOverview();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <QueryView query={overview} loading={<SkeletonCards count={4} className="xl:grid-cols-2" />}>
        {(data) => {
          const cards: { id: string; icon: IconName; title: string; value: number; meta: string; to: string }[] = [
            { id: 'schools', icon: 'school', title: TEXT.cards.schools.title, value: data.schools.total, meta: TEXT.cards.schools.meta(data.schools.active), to: links.schools },
            { id: 'departments', icon: 'layers', title: TEXT.cards.departments.title, value: data.departments.total, meta: TEXT.cards.departments.meta(data.departments.schools), to: links.departments },
            { id: 'programmes', icon: 'academicSetup', title: TEXT.cards.programmes.title, value: data.programmes.total, meta: TEXT.cards.programmes.meta(data.programmes.active, data.programmes.levels), to: links.programmes },
            { id: 'years', icon: 'calendar', title: TEXT.cards.years.title, value: data.years.total, meta: TEXT.cards.years.meta(data.years.current), to: links.academicYears },
          ];
          return (
            <div className="flex flex-col gap-5">
              <div className="stagger grid grid-cols-1 gap-4 md:grid-cols-2">
                {cards.map((card, index) => (
                  <Card key={card.id} as={Link} {...{ to: card.to }} style={staggerStyle(index)} interactive className="flex flex-col gap-3 hover:-translate-y-0.5">
                    <div className="flex items-center gap-3">
                      <IconTile icon={card.icon} size="sm" />
                      <p className="type-card-heading text-fg">{card.title}</p>
                    </div>
                    <div className="flex items-end justify-between gap-3">
                      <div className="flex flex-col">
                        <p className="type-page-title text-fg tabular-nums">
                          <Count value={card.value} />
                        </p>
                        <p className="type-caption text-fg-muted">{card.meta}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 type-label text-primary">
                        {TEXT.open}
                      </span>
                    </div>
                  </Card>
                ))}
              </div>
              <Panel tone="info" title={TEXT.modelTitle}>
                {TEXT.modelText}
              </Panel>
              <Panel size="sm">{TEXT.note}</Panel>
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
