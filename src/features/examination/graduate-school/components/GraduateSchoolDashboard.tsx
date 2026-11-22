import { MetricCard, PageHeader } from '@/shared/components/ui';
import { staggerStyle } from '@/shared/utils/stagger';
import { GS_DASHBOARD_TEXT as TEXT } from '../content';

/** Home screen for the Graduate School Officer. */
export function GraduateSchoolDashboard() {
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader eyebrow={TEXT.eyebrow} title={TEXT.title} description={TEXT.description} />
      <div className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {TEXT.metrics.map((metric, index) => (
          <MetricCard key={metric.id} style={staggerStyle(index)} label={metric.label} value={metric.value} />
        ))}
      </div>
    </div>
  );
}
