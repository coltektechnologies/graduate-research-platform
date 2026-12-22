import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { Button, Card, ConfirmDialog, Input, PageHeader, StatusBadge, buttonClasses } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';

const resolvedExaminer = {
  name: 'Prof. Nana Owusu',
  institution: 'University of Cape Coast',
  speciality: 'AI & Systems',
  email: 'nana.owusu@ucc.edu.gh',
  activeAssignments: 2,
};

const invitations = [
  { id: 'INV-2026-0184', student: 'Ama Osei', examiner: 'Prof. Nana Owusu', status: 'Pending', timing: 'Respond by tomorrow' },
  { id: 'INV-2026-0172', student: 'Mavis Kusi', examiner: 'Dr. Kofi Asare', status: 'Accepted', timing: 'Report due 18 Nov' },
  { id: 'INV-2026-0161', student: 'Samuel Adu', examiner: 'Prof. Esi Kwarteng', status: 'Declined', timing: 'Declined 6 Nov' },
  { id: 'INV-2026-0149', student: 'Kwame Baah', examiner: 'Dr. Mavis Kumi', status: 'Expired', timing: 'Expired 4 Nov' },
] as const;

export function GraduateSchoolExternalIdentity() {
  const toast = useToast();
  const [email, setEmail] = useState('nana.owusu@ucc.edu.gh');
  const [searched, setSearched] = useState(true);

  const search = () => {
    if (!email.trim()) {
      toast.warning('Resolve external identity', 'Enter an academic email address.');
      return;
    }
    setSearched(true);
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="Resolve external academic identity"
        description="Search existing directory and global academic identity before creating a new examiner profile."
      />
      <Card padding="lg">
        <h2 className="mb-4 text-body font-semibold text-fg">Academic email lookup</h2>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <Input aria-label="Academic email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <Button onClick={search}>Search identity</Button>
        </div>
      </Card>
      {searched && (
        <Card padding="lg">
          <StatusBadge tone="success">Verified match found</StatusBadge>
          <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-body font-semibold text-fg">{resolvedExaminer.name}</h2>
              <p className="mt-2 text-caption text-fg-muted">
                {resolvedExaminer.institution} · {resolvedExaminer.speciality} · {resolvedExaminer.email}
              </p>
              <p className="mt-3 text-micro text-fg-muted">
                Existing reusable academic account · current external assignments: {resolvedExaminer.activeAssignments}
              </p>
            </div>
            <Link
              to={buildPath(PATHS.graduateSchool.examinerNomination, { nominationId: 'GR-2025-0188' })}
              className={buttonClasses({ variant: 'primary', size: 'sm' })}
            >
              Use this identity
            </Link>
          </div>
        </Card>
      )}
      <Card padding="lg" muted>
        <h2 className="text-body font-semibold text-fg">Duplicate prevention</h2>
        <p className="mt-3 text-body text-fg-muted">
          A verified academic identity reuses the existing person/account. A new person/account is created only after backend identity checks confirm no matching identity exists.
        </p>
      </Card>
      <div className="flex justify-end">
        <Button variant="secondary" onClick={() => toast.info('Create academic', 'New academic profile creation is not included in this local mock.')}>
          Create new academic
        </Button>
      </div>
    </div>
  );
}

export function GraduateSchoolAssignExternalExaminer({ caseId }: { caseId: string }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const confirm = () => {
    toast.success('External examination package assigned');
    setConfirmOpen(false);
    void navigate(PATHS.graduateSchool.externalInvitations);
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="Assign external examiner"
        description="Kwame Asare · MPhil Computer Science · Examination Copy v1"
        breadcrumbs={[
          { label: 'Research cases', to: buildPath(PATHS.graduateSchool.researchCase, { caseId }) },
          { label: 'Assign external examiner' },
        ]}
        actions={<StatusBadge tone="success">Validated</StatusBadge>}
      />
      <Card padding="lg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="mb-4 text-body font-semibold text-fg">Selected external academic</h2>
            <h3 className="text-section font-semibold text-fg">{resolvedExaminer.name}</h3>
            <p className="mt-2 text-caption text-fg-muted">
              {resolvedExaminer.institution} · {resolvedExaminer.speciality} · verified reusable academic identity
            </p>
            <StatusBadge tone="success" className="mt-4">Available · {resolvedExaminer.activeAssignments} active assignments</StatusBadge>
          </div>
          <Link to={PATHS.graduateSchool.externalIdentity} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>Change examiner</Link>
        </div>
      </Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card padding="lg">
          <h2 className="text-body font-semibold text-fg">Thesis package</h2>
          <h3 className="mt-5 text-section font-semibold text-fg">Examination Copy v1</h3>
          <p className="mt-2 text-caption text-fg-muted">PDF · 7.2 MB · immutable validated version</p>
          <p className="mt-5 text-body text-fg-muted">Access scope: this assignment/case package only</p>
          <Button variant="secondary" className="mt-4" onClick={() => toast.info('Thesis package', 'No document preview is attached to this local mock.')}>Open package</Button>
        </Card>
        <Card padding="lg">
          <h2 className="mb-5 text-body font-semibold text-fg">Deadlines</h2>
          <dl className="flex flex-col gap-5">
            <DetailItem label="Invitation response due" value="10 Nov 2026" />
            <DetailItem label="External report due" value="24 Nov 2026" />
            <p className="text-caption text-fg-muted">Reminder cadence follows institution configuration.</p>
          </dl>
        </Card>
      </div>
      <Card padding="lg" className="flex flex-col gap-4 border-info/20 bg-info-soft sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-3xl text-body text-fg">
          Confirmation creates the scoped external assignment and sends the invitation. Response and report deadlines are recorded in history.
        </p>
        <Button onClick={() => setConfirmOpen(true)} className="shrink-0">Confirm & invite</Button>
      </Card>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirm}
        title="Confirm external examiner assignment?"
        description={`This creates the scoped external assignment and invitation for ${resolvedExaminer.name} using the validated Examination Copy v1.`}
        tone="warning"
        icon="warning"
        summary={`Case ${caseId} · Response due 10 Nov 2026 · Report due 24 Nov 2026`}
        confirmLabel="Confirm & invite"
      />
    </div>
  );
}

export function GraduateSchoolExternalInvitations() {
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="External invitation tracking"
        description="Monitor invitation responses, deadlines, reminders and immutable invitation history."
      />
      <ul className="flex flex-col gap-4">
        {invitations.map((item) => (
          <li key={item.id}>
            <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(10rem,1fr)_minmax(12rem,1.5fr)_7rem_minmax(9rem,1fr)_6.5rem] md:items-center">
              <p className="text-micro text-fg-muted">{item.id}</p>
              <h2 className="text-body font-semibold text-fg">{item.student} · {item.examiner}</h2>
              <InvitationStatus status={item.status} />
              <p className="text-caption text-fg-muted">{item.timing}</p>
              {item.status === 'Declined' || item.status === 'Expired' ? (
                <Link
                  to={buildPath(PATHS.graduateSchool.externalInvitationRecovery, { invitationId: item.id })}
                  className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
                >
                  Recover
                </Link>
              ) : (
                <Link
                  to={buildPath(PATHS.graduateSchool.externalDispatchDetail, { caseId: item.student === 'Ama Osei' ? 'GR-2026-0142' : 'GR-2026-0181' })}
                  className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
                >
                  Open
                </Link>
              )}
            </Card>
          </li>
        ))}
      </ul>
      <Card padding="lg" muted>
        <p className="text-caption text-fg-muted">
          Declined, expired and cancelled invitation events remain in history. Recovery creates a new event/assignment rather than rewriting the original invitation.
        </p>
      </Card>
    </div>
  );
}

export function GraduateSchoolExternalInvitationRecovery({ invitationId }: { invitationId: string }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [option, setOption] = useState<'replace' | 'reassign'>('reassign');

  const confirm = () => {
    toast.success('External reassignment confirmed');
    void navigate(PATHS.graduateSchool.externalInvitations);
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="Recover external assignment"
        description="Samuel Adu · original invitation declined by Prof. Esi Kwarteng"
        breadcrumbs={[
          { label: 'External invitations', to: PATHS.graduateSchool.externalInvitations },
          { label: invitationId },
        ]}
        actions={<StatusBadge tone="danger">Declined</StatusBadge>}
      />
      <Card padding="lg" className="border-danger/20 bg-danger-soft">
        <h2 className="text-body font-semibold text-danger">Original invitation preserved</h2>
        <p className="mt-3 text-body text-fg">
          INV-2026-0161 · Prof. Esi Kwarteng · sent 29 Oct · declined 6 Nov
        </p>
        <p className="mt-2 text-caption text-fg-muted">Reason: unavailable during the requested examination period.</p>
      </Card>
      <Card padding="lg">
        <h2 className="mb-5 text-body font-semibold text-fg">Recovery option</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <button type="button" onClick={() => setOption('replace')} className={optionClasses(option === 'replace')} >
            <span className="text-body font-semibold text-fg">Resend / replace invitation</span>
            <span className="mt-3 text-caption text-fg-muted">Use only if the same academic should receive a fresh scoped invitation after correcting the original event.</span>
          </button>
          <button type="button" onClick={() => setOption('reassign')} className={optionClasses(option === 'reassign')}>
            <span className="text-body font-semibold text-fg">Reassign to another eligible external</span>
            <span className="mt-3 text-caption text-fg-muted">Selected: Dr. Mavis Kumi · KNUST · Available · 0 active assignments</span>
          </button>
        </div>
      </Card>
      <Card padding="lg" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-x-8 gap-y-2 text-caption text-fg-muted">
          <span>Response due: 13 Nov 2026</span>
          <span>Report due: 27 Nov 2026</span>
        </div>
        <Button onClick={confirm}>Confirm reassignment</Button>
      </Card>
    </div>
  );
}

function InvitationStatus({ status }: { status: string }) {
  const tone = status === 'Accepted' ? 'success' : status === 'Declined' || status === 'Expired' ? 'danger' : 'warning';
  return <StatusBadge tone={tone}>{status}</StatusBadge>;
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:items-baseline">
      <dt className="text-caption text-fg-muted">{label}</dt>
      <dd className="text-body font-medium text-fg">{value}</dd>
    </div>
  );
}

function optionClasses(selected: boolean) {
  return `flex min-h-28 flex-col rounded-card border p-5 text-left ${selected ? 'border-primary bg-info-soft' : 'border-border bg-surface'}`;
}
