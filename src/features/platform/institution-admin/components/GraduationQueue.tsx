import { useState } from 'react';
import { Button, Card, ConfirmDialog, PageHeader, StatusBadge } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';

const students = [
  { id: 'ama-osei', name: 'Ama Osei', programme: 'MPhil Computer Science', status: 'Eligible', note: 'All criteria complete' },
  { id: 'daniel-mensah', name: 'Daniel Mensah', programme: 'MPhil Computer Science', status: 'Blocked', note: 'Repository not ready' },
  { id: 'mavis-kusi', name: 'Mavis Kusi', programme: 'PhD Computer Science', status: 'Blocked', note: 'Administrative hold' },
  { id: 'samuel-adu', name: 'Samuel Adu', programme: 'MPhil Data Science', status: 'Eligible', note: 'All criteria complete' },
];

export function GraduationQueue() {
  const toast = useToast();
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [confirmBulk, setConfirmBulk] = useState(false);
  const reviewing = students.find((student) => student.id === reviewingId);

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="Graduation queue"
        description="Students eligible or blocked for the institution's explicit graduation action."
      />
      <ul className="flex flex-col gap-4">
        {students.map((student) => (
          <li key={student.id}>
            <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(12rem,1fr)_minmax(12rem,1.1fr)_7.5rem_9rem] md:items-center">
              <div>
                <h2 className="text-body font-semibold text-fg">{student.name}</h2>
                <p className="mt-1 text-caption text-fg-muted">{student.programme}</p>
              </div>
              <StatusBadge tone={student.status === 'Eligible' ? 'success' : 'danger'}>{student.status}</StatusBadge>
              <p className="text-caption text-fg-muted">{student.note}</p>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  if (student.status === 'Eligible') setReviewingId(student.id);
                  else toast.warning(student.name, `Graduation is blocked: ${student.note}.`);
                }}
              >
                {student.status === 'Eligible' ? 'Review' : 'View blockers'}
              </Button>
            </Card>
          </li>
        ))}
      </ul>
      <Card padding="lg" muted>
        <p className="text-caption text-fg-muted">
          Eligibility checks defense outcome · post-defense clearance · academic final approval · repository readiness · no blocking hold · programme/award-year data.
        </p>
      </Card>
      <div className="flex justify-end">
        <Button onClick={() => setConfirmBulk(true)}>
          Start bulk graduation
        </Button>
      </div>
      <ConfirmDialog
        open={Boolean(reviewing)}
        onClose={() => setReviewingId(null)}
        onConfirm={() => {
          if (reviewing) toast.success('Graduation confirmed', `${reviewing.name} is ready for the mock graduation action.`);
          setReviewingId(null);
        }}
        title="Confirm graduation action"
        description={reviewing ? `Review the eligibility checks for ${reviewing.name} before proceeding.` : undefined}
        tone="success"
        icon="check"
        summary={reviewing ? `${reviewing.programme} · ${reviewing.note}` : undefined}
        summaryTone="success"
        confirmLabel="Confirm graduation"
      />
      <ConfirmDialog
        open={confirmBulk}
        onClose={() => setConfirmBulk(false)}
        onConfirm={() => {
          toast.success('Mock bulk graduation prepared', '2 eligible students passed the local eligibility check.');
          setConfirmBulk(false);
        }}
        title="Review bulk graduation"
        description="The mock check will include eligible students and leave blocked records unchanged."
        tone="warning"
        icon="check"
        summary="2 eligible · 2 blocked · award-year validation required"
        confirmLabel="Run mock eligibility check"
      />
    </div>
  );
}
