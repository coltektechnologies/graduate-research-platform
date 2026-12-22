import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { Button, Card, ConfirmDialog, Input, PageHeader, Select, StatusBadge, buttonClasses } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';

const supervisors = [
  {
    id: 'ama-mensah',
    name: 'Dr. Ama Mensah',
    department: 'ML & Systems',
    institution: 'Internal academic',
    email: 'ama.mensah@uenr.edu.gh',
    status: 'Active',
    activeAssignments: 8,
    pendingReviews: 3,
  },
  {
    id: 'kwesi-boateng',
    name: 'Dr. Kwesi Boateng',
    department: 'Distributed Systems',
    institution: 'Internal academic',
    email: 'kwesi.boateng@uenr.edu.gh',
    status: 'Available',
    activeAssignments: 6,
    pendingReviews: 2,
  },
  {
    id: 'kofi-asare',
    name: 'Dr. Kofi Asare',
    department: 'Computer Science',
    institution: 'Internal academic',
    email: 'kofi.asare@uenr.edu.gh',
    status: 'Available',
    activeAssignments: 4,
    pendingReviews: 1,
  },
  {
    id: 'mavis-kumi',
    name: 'Dr. Mavis Kumi',
    department: 'Information Systems',
    institution: 'External · KNUST',
    email: 'mavis.kumi@knust.edu.gh',
    status: 'Available',
    activeAssignments: 0,
    pendingReviews: 0,
  },
  {
    id: 'nana-owusu',
    name: 'Prof. Nana Owusu',
    department: 'AI & Systems',
    institution: 'External · University of Cape Coast',
    email: 'nana.owusu@ucc.edu.gh',
    status: 'Available',
    activeAssignments: 2,
    pendingReviews: 1,
  },
] as const;

export function GraduateSchoolSupervisors() {
  const [query, setQuery] = useState('');
  const filtered = supervisors.filter((item) =>
    `${item.name} ${item.department}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title="Supervisors & externals" description="Internal supervisor and external examiner profiles with current workload." />
      <Input
        aria-label="Search supervisors"
        placeholder="Search name or department"
        leftIcon="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <ul className="flex flex-col gap-4">
        {filtered.map((item) => (
          <li key={item.id}>
            <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(12rem,1fr)_minmax(10rem,1fr)_7.5rem] md:items-center">
              <div>
                <h2 className="text-body font-semibold text-fg">{item.name}</h2>
                <p className="mt-1 text-caption text-fg-muted">{item.department}</p>
              </div>
              <p className="text-caption text-fg-muted">{item.activeAssignments} active assignments</p>
              <Link
                to={buildPath(PATHS.graduateSchool.supervisor, { supervisorId: item.id })}
                className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
              >
                Open
              </Link>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GraduateSchoolSupervisorProfile({ supervisorId }: { supervisorId: string }) {
  const supervisor = supervisors.find((item) => item.id === supervisorId);
  if (!supervisor) {
    return (
      <Card padding="lg" className="flex flex-col items-start gap-4">
        <p className="text-body text-fg-muted">Supervisor profile not found.</p>
        <Link to={PATHS.graduateSchool.supervisors} className={buttonClasses({ variant: 'secondary' })}>Back to supervisors</Link>
      </Card>
    );
  }

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={supervisor.name}
        description={`${supervisor.institution} · ${supervisor.department}`}
        breadcrumbs={[{ label: 'Supervisors', to: PATHS.graduateSchool.supervisors }, { label: supervisor.name }]}
        actions={<StatusBadge tone={supervisor.status === 'Active' ? 'success' : 'neutral'}>{supervisor.status}</StatusBadge>}
      />
      <Card padding="lg">
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <DetailItem label="Email" value={supervisor.email} />
          <DetailItem label="Specialisation" value={supervisor.department} />
          <DetailItem label="Status" value={supervisor.status} />
          <DetailItem label="Accepting new assignments" value="Yes" />
        </dl>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2">
        <Metric label="Active assignments" value={String(supervisor.activeAssignments)} />
        <Metric label="Pending reviews" value={String(supervisor.pendingReviews)} />
        <Metric label="Median review turnaround" value="5.4 days" />
        <Metric label="Historical assignments" value="27" />
      </div>
      <Card padding="lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-body font-semibold text-fg">Current assignments</h2>
          <Link to={PATHS.graduateSchool.researchCases} className="text-caption font-medium text-primary">View all assignments</Link>
        </div>
        <div className="mt-5 flex flex-col gap-2 text-body text-fg">
          <p>Ama Osei · Primary supervisor · Internal review</p>
          <p>Daniel Mensah · Primary supervisor · Corrections</p>
        </div>
      </Card>
    </div>
  );
}

export function GraduateSchoolAssignSupervisors({ caseId }: { caseId: string }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [primary, setPrimary] = useState('');
  const [coSupervisor, setCoSupervisor] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const requestConfirm = () => {
    if (!primary || !coSupervisor || primary === coSupervisor) {
      toast.warning('Assign internal supervisors', 'Select two different eligible supervisors.');
      return;
    }
    setConfirmOpen(true);
  };

  const confirm = () => {
    toast.success('Internal supervisors assigned');
    setConfirmOpen(false);
    void navigate(buildPath(PATHS.graduateSchool.researchCase, { caseId }));
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="Assign internal supervisors"
        description="Ama Osei · MPhil Computer Science"
        breadcrumbs={[
          { label: 'Research cases', to: PATHS.graduateSchool.researchCases },
          { label: caseId, to: buildPath(PATHS.graduateSchool.researchCase, { caseId }) },
          { label: 'Assign supervisors' },
        ]}
        actions={<StatusBadge tone="warning">2 required</StatusBadge>}
      />
      <Card padding="lg" className="border-info/20 bg-info-soft">
        <h2 className="text-body font-semibold text-info">Programme requirement</h2>
        <p className="mt-3 text-body text-fg">MPhil Computer Science requires 2 active internal supervisor assignments: Primary + Co-supervisor.</p>
      </Card>
      <Card padding="lg">
        <h2 className="mb-5 text-body font-semibold text-fg">Search eligible academics</h2>
        <Input aria-label="Search academics" placeholder="Search departments, specialisation or name" leftIcon="search" />
        <div className="mt-5 flex flex-col gap-3">
          {supervisors.slice(0, 2).map((item) => (
            <div key={item.id} className="grid gap-3 border-t border-border pt-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
              <p className="text-body text-fg">{item.name} · {item.department} · {item.activeAssignments} active assignments</p>
              <Button size="sm" variant={primary === item.id ? 'primary' : 'secondary'} onClick={() => setPrimary(item.id)}>Select primary</Button>
              <Button size="sm" variant={coSupervisor === item.id ? 'primary' : 'secondary'} onClick={() => setCoSupervisor(item.id)}>Select co-supervisor</Button>
            </div>
          ))}
        </div>
      </Card>
      <Card padding="lg">
        <h2 className="mb-5 text-body font-semibold text-fg">Selected supervision team</h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          <DetailItem label="Primary supervisor" value={supervisors.find((item) => item.id === primary)?.name ?? 'Not selected'} />
          <DetailItem label="Co-supervisor" value={supervisors.find((item) => item.id === coSupervisor)?.name ?? 'Not selected'} />
        </dl>
        <p className="mt-5 text-caption text-fg-muted">Duplicate, inactive, unavailable or ineligible assignments are blocked before confirmation.</p>
      </Card>
      <div className="flex justify-end">
        <Button onClick={requestConfirm}>Confirm assignment</Button>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirm}
        title="Confirm supervisor assignment?"
        description={`This assigns ${supervisors.find((item) => item.id === primary)?.name ?? 'the selected primary supervisor'} as Primary Supervisor and ${supervisors.find((item) => item.id === coSupervisor)?.name ?? 'the selected co-supervisor'} as Co-supervisor to this active research case.`}
        tone="warning"
        icon="warning"
        summary={`Case ${caseId} · MPhil Computer Science · 2 of 2 roles filled`}
        confirmLabel="Confirm"
      />
    </div>
  );
}

export function GraduateSchoolReassignSupervisor({ caseId, supervisorId }: { caseId: string; supervisorId: string }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [replacement, setReplacement] = useState('kofi-asare');
  const [reason, setReason] = useState('Current co-supervisor on approved study leave through March 2027.');
  const [confirmOpen, setConfirmOpen] = useState(false);

  const requestConfirm = (event: FormEvent) => {
    event.preventDefault();
    if (!replacement || !reason.trim()) {
      toast.warning('Reassign supervisor', 'Select a replacement and provide a reason.');
      return;
    }
    setConfirmOpen(true);
  };

  const confirm = () => {
    toast.success('Supervisor reassigned');
    setConfirmOpen(false);
    void navigate(buildPath(PATHS.graduateSchool.researchCase, { caseId }));
  };

  const current = supervisors.find((item) => item.id === supervisorId) ?? supervisors[1];

  return (
    <form onSubmit={requestConfirm} className="flex animate-rise flex-col gap-6">
      <PageHeader
        title="Reassign supervisor"
        description="Replace one active supervisor while preserving the previous assignment and review history."
        breadcrumbs={[
          { label: 'Research cases', to: PATHS.graduateSchool.researchCases },
          { label: caseId, to: buildPath(PATHS.graduateSchool.researchCase, { caseId }) },
          { label: 'Supervisor reassignment' },
        ]}
        actions={<StatusBadge tone="warning">Reason required</StatusBadge>}
      />
      <Card padding="lg">
        <h2 className="mb-4 text-body font-semibold text-fg">Current assignment</h2>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="text-body font-semibold text-fg">{current.name}</p>
          <p className="text-caption text-fg-muted">Co-supervisor · assigned 14 Sep 2026 · 2 completed reviews preserved</p>
        </div>
      </Card>
      <Card padding="lg">
        <h2 className="mb-4 text-body font-semibold text-fg">Replacement academic</h2>
        <Select
          label="Academic"
          value={replacement}
          onChange={(event) => setReplacement(event.target.value)}
          options={[
            { value: 'kofi-asare', label: 'Dr. Kofi Asare · Computer Science · Available' },
            { value: 'ama-mensah', label: 'Dr. Ama Mensah · ML & Systems · Available' },
          ]}
        />
        <p className="mt-3 text-caption text-fg-muted">Current workload: 4 active assignments</p>
      </Card>
      <Card padding="lg">
        <h2 className="mb-4 text-body font-semibold text-fg">Reason for reassignment</h2>
        <Input value={reason} onChange={(event) => setReason(event.target.value)} aria-label="Reason for reassignment" />
        <p className="mt-3 text-caption text-fg-muted">Prior assignment remains visible in case history; completed reviews stay attributed to the original academic.</p>
      </Card>
      <div className="flex justify-end">
        <Button type="submit">Confirm reassignment</Button>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={confirm}
        title="Confirm supervisor reassignment?"
        description={`${current.name} will be replaced by ${supervisors.find((item) => item.id === replacement)?.name ?? 'the selected supervisor'}. The previous assignment and completed reviews remain preserved.`}
        tone="warning"
        icon="warning"
        summary={`Reason: ${reason}`}
        confirmLabel="Reassign"
      />
    </form>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1">
      <dt className="text-caption text-fg-muted">{label}</dt>
      <dd className="text-body font-medium text-fg">{value}</dd>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <Card padding="lg">
      <p className="text-caption text-fg-muted">{label}</p>
      <p className="mt-4 text-section font-semibold text-fg">{value}</p>
    </Card>
  );
}
