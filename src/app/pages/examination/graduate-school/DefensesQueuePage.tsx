import { Link } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { buttonClasses, Card, PageHeader, StatusBadge } from '@/shared/components/ui';

const metrics = [
  { label: 'Eligible unscheduled', value: '7', note: 'Add to session' },
  { label: 'Upcoming sessions', value: '3', note: 'Next 24 Nov' },
  { label: 'Outcomes pending', value: '4', note: 'Record results' },
  { label: 'Post-defense work', value: '2', note: 'Corrections active' },
];

const readyStudents = [
  { id: 'ama-osei', name: 'Ama Osei', programme: 'MPhil Computer Science', thesis: 'Final Thesis v4', state: 'Ready' },
  { id: 'mavis-kusi', name: 'Mavis Kusi', programme: 'PhD Computer Science', thesis: 'Final Thesis v5', state: 'Ready' },
  { id: 'samuel-adu', name: 'Samuel Adu', programme: 'MPhil Data Science', thesis: 'Final Thesis v3', state: 'Panel pending' },
];

export default function DefensesQueuePage() {
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="Defenses"
        description="Readiness, scheduling, published sessions and outcome follow-up."
      />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Defense overview">
        {metrics.map((metric) => (
          <Card key={metric.label} padding="md" className="flex min-h-32 flex-col justify-between gap-4">
            <p className="text-caption text-fg-muted">{metric.label}</p>
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-page-title font-bold tabular-nums text-fg">{metric.value}</p>
              <p className="text-caption text-fg-muted">{metric.note}</p>
            </div>
          </Card>
        ))}
      </section>
      <section className="flex flex-col gap-4" aria-labelledby="defense-ready-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="defense-ready-heading" className="text-section font-semibold text-fg">Defense-ready students</h2>
          <Link to={PATHS.graduateSchool.scheduleDefense} className={buttonClasses({ size: 'sm' })}>
            Create session
          </Link>
        </div>
        <ul className="flex flex-col gap-3">
          {readyStudents.map((student) => (
            <li key={student.id}>
              <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(10rem,1.2fr)_minmax(10rem,1.5fr)_minmax(8rem,1fr)_9rem] md:items-center">
                <h3 className="text-body font-semibold text-fg">{student.name}</h3>
                <p className="text-caption text-fg-muted">{student.programme}</p>
                <p className="text-caption text-fg">{student.thesis}</p>
                <StatusBadge tone={student.state === 'Ready' ? 'success' : 'warning'}>{student.state}</StatusBadge>
              </Card>
            </li>
          ))}
        </ul>
      </section>
      <Card padding="md" className="flex flex-col gap-2 border-info/20 bg-info-soft sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-body font-semibold text-info">Next published session</h2>
          <p className="mt-1 text-caption text-fg">24 Nov 2026 · Conference Room 2 · 6 students · 09:00–15:30 GMT</p>
        </div>
        <Link to={PATHS.graduateSchool.defenseSessions} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
          Open session
        </Link>
      </Card>
    </div>
  );
}
