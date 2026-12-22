import { Link } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { buttonClasses, Card, PageHeader, StatusBadge } from '@/shared/components/ui';

const escalations = [
  { id: 'ESC-0261', item: 'Submission validation', student: 'Esi Boateng', age: '3 days overdue', to: PATHS.graduateSchool.vetting, state: 'Overdue' },
  { id: 'ESC-0257', item: 'External report processing', student: 'Daniel Mensah', age: '2 days overdue', to: PATHS.graduateSchool.externalDispatch, state: 'Needs review' },
  { id: 'ESC-0249', item: 'Post-defense correction clearance', student: 'Mavis Kusi', age: 'Due today', to: PATHS.graduateSchool.defenses, state: 'Due soon' },
];

export default function EscalationsPage() {
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title="Deadlines & escalations" description="Mock operational items requiring Graduate School follow-up." />
      <ul className="flex flex-col gap-3">
        {escalations.map((item) => (
          <li key={item.id}>
            <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(11rem,1.2fr)_minmax(8rem,1fr)_9rem_8rem] md:items-center">
              <div>
                <p className="text-micro text-fg-muted">{item.id}</p>
                <h2 className="mt-1 text-body font-semibold text-fg">{item.item}</h2>
                <p className="mt-1 text-caption text-fg-muted">{item.student}</p>
              </div>
              <p className="text-caption text-fg-muted">{item.age}</p>
              <StatusBadge tone={item.state === 'Due soon' ? 'warning' : 'danger'}>{item.state}</StatusBadge>
              <Link to={item.to} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>Open queue</Link>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}
