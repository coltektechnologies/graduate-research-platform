import { Button, Card, PageHeader, StatusBadge } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';

export function DefenseRedefense({ studentId }: { studentId: string }) {
  const toast = useToast();
  const studentName = studentId === 'ama-osei' ? 'Ama Osei' : 'Student';

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="Create re-defense attempt"
        description="Defense Attempt 1 remains unchanged. Re-defense uses the normal eligibility and scheduling infrastructure."
        actions={<StatusBadge tone="danger">Re-defense required</StatusBadge>}
      />
      <Card padding="lg" className="border-danger/20 bg-danger-soft">
        <p className="text-caption font-medium uppercase text-danger">Defense Attempt 1</p>
        <h2 className="mt-3 text-section font-semibold text-fg">Re-defense Required</h2>
        <p className="mt-3 text-caption text-fg">Recorded 30 Oct 2026 · {studentName} · defended Final Thesis v3 · immutable outcome retained</p>
      </Card>
      <Card padding="lg">
        <h2 className="text-body font-semibold text-fg">Attempt 2 readiness</h2>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3"><dt className="text-caption text-fg">Required revision submitted</dt><dd><StatusBadge tone="success">Complete</StatusBadge></dd></div>
          <div className="flex items-center justify-between gap-3"><dt className="text-caption text-fg">Internal verification</dt><dd><StatusBadge tone="success">Complete</StatusBadge></dd></div>
          <div className="flex items-center justify-between gap-3"><dt className="text-caption text-fg">Graduate School clearance</dt><dd><StatusBadge tone="success">Complete</StatusBadge></dd></div>
          <div className="flex items-center justify-between gap-3"><dt className="text-caption text-fg">Re-defense thesis version</dt><dd><StatusBadge tone="success">Final Thesis v4</StatusBadge></dd></div>
        </dl>
      </Card>
      <Card padding="lg" className="border-info/20 bg-info-soft">
        <h2 className="text-body font-semibold text-info">Next step</h2>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-3xl text-caption text-fg">Creating Attempt 2 marks the case eligible for re-defense scheduling. It does not copy or overwrite Attempt 1's outcome, panel record or remarks.</p>
          <Button onClick={() => toast.success('Attempt 2 created', 'The student is now eligible for re-defense scheduling.')}>
            Create Attempt 2
          </Button>
        </div>
      </Card>
    </div>
  );
}
