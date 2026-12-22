import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { buildPath, PATHS } from '@/app/router/paths';
import { Button, Card, ConfirmDialog, Input, PageHeader, Select, StatusBadge } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';

const eligibleStudents = [
  { id: 'ama-osei', name: 'Ama Osei', thesis: 'Final Thesis v4' },
  { id: 'mavis-kusi', name: 'Mavis Kusi', thesis: 'Final Thesis v5' },
  { id: 'samuel-adu', name: 'Samuel Adu', thesis: 'Final Thesis v3' },
];

export function DefenseCreate() {
  const navigate = useNavigate();
  const toast = useToast();
  const [selected, setSelected] = useState<string[]>(['ama-osei', 'mavis-kusi', 'samuel-adu']);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const toggleStudent = (id: string) => {
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const publish = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected.length) {
      toast.warning('Selected students', 'Select at least one defense-ready student.');
      return;
    }
    setConfirmOpen(true);
  };

  const confirmPublish = () => {
    toast.success('Defense session published', `DEF-2026-024 · ${selected.length} students scheduled`);
    setConfirmOpen(false);
    void navigate(buildPath(PATHS.examination.defenseSession, { sessionId: 'DEF-2026-024' }));
  };

  return (
    <form className="flex animate-rise flex-col gap-6" onSubmit={publish}>
      <PageHeader
        title="Create defense session"
        description="Configure the session, then add multiple eligible students from system records."
      />
      <Card padding="lg">
        <h2 className="text-body font-semibold text-fg">Session details</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Select label="Academic year" value="2026/2027" onChange={() => undefined} options={[{ value: '2026/2027', label: '2026/2027' }]} />
          <Input label="Date" type="date" defaultValue="2026-11-24" required />
          <Input label="Start time" type="time" defaultValue="09:00" required />
          <Input label="Venue / meeting link" defaultValue="Graduate School Conference Room 2" required />
          <Select label="Default slot duration" value="45" onChange={() => undefined} options={[{ value: '45', label: '45 minutes' }]} />
          <Input label="Breaks" defaultValue="12:30–13:15 lunch" />
        </div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card padding="lg">
          <h2 className="text-body font-semibold text-fg">Default panel</h2>
          <dl className="mt-5 flex flex-col gap-3 text-caption text-fg">
            <div><dt className="text-fg-muted">Chair</dt><dd className="mt-1 font-medium">Prof. Kofi Mensah</dd></div>
            <div><dt className="text-fg-muted">Member</dt><dd className="mt-1 font-medium">Dr. Mavis Osei</dd></div>
            <div><dt className="text-fg-muted">Member</dt><dd className="mt-1 font-medium">Dr. Kwesi Arthur</dd></div>
          </dl>
        </Card>
        <Card padding="lg">
          <h2 className="text-body font-semibold text-info">Bulk add eligible students</h2>
          <p className="mt-4 text-body text-fg-muted">Choose from defense-ready research cases. Student and thesis data is pulled from the system.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {eligibleStudents.map((student) => (
              <Button
                key={student.id}
                type="button"
                size="sm"
                variant={selected.includes(student.id) ? 'primary' : 'secondary'}
                onClick={() => toggleStudent(student.id)}
              >
                {selected.includes(student.id) ? 'Remove ' : 'Add '}{student.name}
              </Button>
            ))}
          </div>
        </Card>
      </div>
      <Card padding="lg">
        <h2 className="text-body font-semibold text-fg">Selected students · {selected.length}</h2>
        <ul className="mt-5 flex flex-col gap-4">
          {selected.map((id, index) => {
            const student = eligibleStudents.find((item) => item.id === id);
            if (!student) return null;
            const time = index === 0 ? '09:00' : index === 1 ? '09:45' : '10:30';
            return (
              <li key={id} className="grid gap-2 sm:grid-cols-[5rem_1fr_1fr_7.5rem] sm:items-center">
                <span className="text-caption text-fg-muted">{time}</span>
                <span className="text-body text-fg">{student.name}</span>
                <span className="text-caption text-fg-muted">{student.thesis}</span>
                <StatusBadge tone="success" className="w-fit">No conflicts</StatusBadge>
              </li>
            );
          })}
        </ul>
      </Card>
      <div className="flex justify-end">
        <Button type="submit">Review & publish</Button>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirmPublish}
        title="Publish this defense schedule?"
        description="Publishing notifies affected students and panel members and creates an immutable schedule event. Later reschedules, postponements or cancellations preserve this version."
        tone="warning"
        icon="warning"
        summary={`DEF-2026-024 · ${selected.length} students · 2 panels · Conflict check passed`}
        confirmLabel="Publish"
        cancelLabel="Review"
      />
    </form>
  );
}
