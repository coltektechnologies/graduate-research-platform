import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { ApiError } from '@/shared/api';
import { humanise } from '@/shared/components/lifecycle';
import {
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  Input,
  PageHeader,
  Panel,
  QueryView,
  Select,
  StatusBadge,
  Textarea,
  buttonClasses,
} from '@/shared/components/ui';
import { useAccess } from '@/shared/hooks/useAccess';
import { useSession } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import {
  assignSupervisors,
  reassignSupervisor,
  type Academic,
  type NewSupervisor,
  type SupervisorResponsibility,
} from '../api/casesApi';
import { SUPERVISION_TEXT as TEXT } from '../content/supervision';
import { inviteScopes, type Affiliation } from '../api/academicInvitesApi';
import { InviteAcademicDialog, type SentInvite } from './InviteAcademicDialog';
import {
  useAcademicProfile,
  useAcademics,
  useCaseSummary,
  useCaseSupervisors,
  useSupervisorDirectory,
  useSupervisorRequirements,
} from '../hooks/useCases';
import { useResearchCase } from '../hooks/useResearchCase';
import { useInstitutionId } from '../hooks/useStudents';

function useDebounced(value: string, delay = 300): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

const writeError = (error: unknown): string => {
  if (error instanceof ApiError && error.status === 409) return TEXT.conflict;
  return error instanceof Error ? error.message : String(error);
};

const responsibilityLabel = (value: SupervisorResponsibility) => (value === 'primary' ? TEXT.primary : TEXT.coSupervisor);

const availabilityTone = (value: string) => (value === 'available' ? 'success' : 'warning');

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1">
      <dt className="text-caption text-fg-muted">{label}</dt>
      <dd className="text-body font-medium text-fg">{value}</dd>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <Card padding="lg">
      <p className="text-caption text-fg-muted">{label}</p>
      <p className="mt-4 text-section font-semibold text-fg">{value}</p>
    </Card>
  );
}

// ---------------------------------------------------------------- directory

export function GraduateSchoolSupervisors() {
  const [query, setQuery] = useState('');
  const [affiliation, setAffiliation] = useState('');
  const [inviting, setInviting] = useState<Affiliation | null>(null);
  const search = useDebounced(query);
  const academics = useAcademics({ q: search, affiliation });
  const capabilities = useSession().user?.access?.capabilities;
  // Before access details load (or without them) keep the buttons; the backend still checks.
  const canInvite = (kind: Affiliation) => (capabilities ? inviteScopes(capabilities, kind).length > 0 : true);
  const directoryForbidden = academics.error instanceof ApiError && academics.error.status === 403;

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.directoryTitle}
        description={TEXT.directoryDescription}
        actions={
          <>
            {canInvite('internal') && (
              <Button leftIcon="plus" onClick={() => setInviting('internal')}>
                {TEXT.invite.inviteInternal}
              </Button>
            )}
            {canInvite('external') && (
              <Button variant="secondary" leftIcon="plus" onClick={() => setInviting('external')}>
                {TEXT.invite.inviteExternal}
              </Button>
            )}
          </>
        }
      />
      {inviting && (
        <InviteAcademicDialog
          key={inviting}
          open
          affiliation={inviting}
          onClose={() => setInviting(null)}
          onSent={() => academics.refetch()}
        />
      )}
      {directoryForbidden ? (
        <Panel tone="info" size="sm">
          {TEXT.directoryNotAllowed}
        </Panel>
      ) : (
      <>
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select
          aria-label={TEXT.affiliation}
          options={[
            { value: '', label: TEXT.allAffiliations },
            { value: 'internal', label: TEXT.internal },
            { value: 'external', label: TEXT.external },
          ]}
          value={affiliation}
          onChange={(event) => setAffiliation(event.target.value)}
        />
      </div>
      <QueryView
        query={academics}
        error={{ title: TEXT.directoryError }}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="supervisors" title={TEXT.directoryEmpty} description={TEXT.directoryEmptyText} />}
      >
        {(list) => (
          <ul className="flex flex-col gap-4">
            {list.map((item) => (
              <li key={item.academicId}>
                <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(12rem,1fr)_minmax(10rem,1fr)_auto_7.5rem] md:items-center">
                  <div className="min-w-0">
                    <h2 className="text-body font-semibold text-fg">{item.displayName}</h2>
                    <p className="mt-1 text-caption text-fg-muted">{[item.title, item.department?.name ?? item.organizationLabel].filter(Boolean).join(' · ')}</p>
                  </div>
                  <p className="text-caption text-fg-muted">{item.specialization ?? '—'}</p>
                  <StatusBadge tone={availabilityTone(item.availability)}>{humanise(item.availability)}</StatusBadge>
                  <Link
                    to={buildPath(PATHS.graduateSchool.supervisor, { supervisorId: item.academicId })}
                    className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
                  >
                    {TEXT.open}
                  </Link>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </QueryView>
      </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- profile

export function GraduateSchoolSupervisorProfile({ supervisorId }: { supervisorId: string }) {
  const profile = useAcademicProfile(supervisorId);
  const notFound = profile.error instanceof ApiError && (profile.error.status === 404 || profile.error.status === 403);

  if (profile.status === 'error' && notFound) {
    return (
      <EmptyState
        icon="supervisors"
        title={TEXT.profileNotFound}
        action={
          <Link to={PATHS.graduateSchool.supervisors} className={buttonClasses({ variant: 'secondary' })}>
            {TEXT.back}
          </Link>
        }
      />
    );
  }

  return (
    <QueryView query={profile}>
      {({ academic, assignments }) => (
        <div className="flex animate-rise flex-col gap-6">
          <PageHeader
            title={academic.displayName}
            description={[academic.title, academic.organizationLabel].filter(Boolean).join(' · ')}
            breadcrumbs={[{ label: TEXT.directoryTitle, to: PATHS.graduateSchool.supervisors }, { label: academic.displayName }]}
            actions={<StatusBadge tone={availabilityTone(academic.availability)}>{humanise(academic.availability)}</StatusBadge>}
          />
          <Card padding="lg">
            <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              <DetailItem label={TEXT.affiliation} value={academic.affiliation === 'internal' ? TEXT.internal : TEXT.external} />
              <DetailItem label={TEXT.specialisation} value={academic.specialization ?? '—'} />
              <DetailItem label={TEXT.department} value={[academic.department?.name, academic.school?.name].filter(Boolean).join(' · ') || '—'} />
              <DetailItem
                label={TEXT.eligibility}
                value={
                  [academic.eligibleFor.supervision && TEXT.canSupervise, academic.eligibleFor.examination && TEXT.canExamine].filter(Boolean).join(' · ') ||
                  TEXT.notEligible
                }
              />
            </dl>
          </Card>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label={TEXT.currentSupervision} value={academic.workload.currentSupervision} />
            <Metric label={TEXT.historicalSupervision} value={academic.workload.historicalSupervision} />
            <Metric label={TEXT.currentExamination} value={academic.workload.currentExternalExamination} />
            <Metric label={TEXT.historicalExamination} value={academic.workload.historicalExternalExamination} />
          </div>
          <Card padding="lg">
            <h2 className="mb-4 text-body font-semibold text-fg">{TEXT.assignments}</h2>
            {assignments.length === 0 ? (
              <p className="text-caption text-fg-muted">{TEXT.noAssignments}</p>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {assignments.map((item) => (
                  <li key={item.assignmentId} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div>
                      <p className="text-body text-fg">{humanise(item.kind)}</p>
                      <p className="text-caption text-fg-muted">{TEXT.assignedOn(new Date(item.assignedAt).toLocaleDateString())}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge tone={item.status === 'active' ? 'success' : 'neutral'}>{humanise(item.status)}</StatusBadge>
                      <Link
                        to={buildPath(PATHS.graduateSchool.researchCase, { caseId: item.caseId })}
                        className="text-caption font-medium text-primary hover:text-primary-hover"
                      >
                        {TEXT.openCase}
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </QueryView>
  );
}

// ---------------------------------------------------------------- assign team

interface TeamMember extends NewSupervisor {
  name: string;
}

function CaseCrumbs({ caseId, label }: { caseId: string; label: string }) {
  const summary = useCaseSummary(caseId);
  const name = summary.data?.studentName ?? TEXT.caseLabel(caseId);
  return (
    <PageHeader
      title={label}
      description={summary.data ? `${summary.data.studentName} · ${summary.data.programme}` : undefined}
      breadcrumbs={[
        { label: TEXT.casesTitle, to: PATHS.graduateSchool.researchCases },
        { label: name, to: buildPath(PATHS.graduateSchool.researchCase, { caseId }) },
        { label },
      ]}
    />
  );
}

export function GraduateSchoolAssignSupervisors({ caseId }: { caseId: string }) {
  const institutionId = useInstitutionId();
  const navigate = useNavigate();
  const toast = useToast();
  const access = useAccess();
  const requirements = useSupervisorRequirements(caseId);
  const [query, setQuery] = useState('');
  const search = useDebounced(query);
  const directory = useSupervisorDirectory(search);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState('');
  const [adding, setAdding] = useState<Affiliation | null>(null);
  const [invited, setInvited] = useState<SentInvite[]>([]);
  const [externals, setExternals] = useState<SentInvite[]>([]);
  const capabilities = useSession().user?.access?.capabilities;
  // Before access details load keep the options; the backend still checks the invite permission.
  const canAdd = (kind: Affiliation) => (capabilities ? inviteScopes(capabilities, kind).length > 0 : true);
  const retry = useRef<{ fingerprint: string; key: string } | null>(null);

  const rule = requirements.data?.status === 'resolved' ? requirements.data : null;
  const primaries = team.filter((item) => item.responsibility === 'primary').length;
  const coSupervisors = team.length - primaries;

  const teamProblem = (): string => {
    if (!rule) return TEXT.ruleMissing;
    if (team.length !== rule.requiredSupervisorCount) return TEXT.needCount(rule.requiredSupervisorCount);
    if (primaries < rule.categoryMinimums.primaryMinimum) return TEXT.needPrimary(rule.categoryMinimums.primaryMinimum);
    if (coSupervisors < rule.categoryMinimums.coSupervisorMinimum) return TEXT.needCo(rule.categoryMinimums.coSupervisorMinimum);
    return '';
  };

  const add = (academic: Academic, responsibility: SupervisorResponsibility) => {
    setProblem('');
    setTeam((current) => [
      ...current.filter((item) => item.academicId !== academic.academicId),
      { academicId: academic.academicId, name: academic.displayName, responsibility },
    ]);
  };

  const requestConfirm = () => {
    const found = teamProblem();
    setProblem(found);
    if (!found) setConfirmOpen(true);
  };

  const confirm = async () => {
    if (!rule) return;
    const supervisors = team.map(({ academicId, responsibility }) => ({ academicId, responsibility }));
    const fingerprint = JSON.stringify({ revision: rule.caseRevision, supervisors });
    if (retry.current?.fingerprint !== fingerprint) retry.current = { fingerprint, key: crypto.randomUUID() };
    setSaving(true);
    try {
      await assignSupervisors(institutionId, caseId, rule.caseRevision, supervisors, retry.current.key);
      retry.current = null;
      toast.success(TEXT.assigned);
      void navigate(buildPath(PATHS.graduateSchool.researchCase, { caseId }));
    } catch (error) {
      setConfirmOpen(false);
      setProblem(writeError(error));
      requirements.refetch();
    } finally {
      setSaving(false);
    }
  };

  if (access.live && !access.can('supervisor.assign') && !access.hasRole('graduate_school_admin')) {
    return (
      <div className="flex flex-col gap-6">
        <CaseCrumbs caseId={caseId} label={TEXT.assignTitle} />
        <Panel tone="warning" size="sm">
          {TEXT.noAuthority}
        </Panel>
      </div>
    );
  }

  return (
    <div className="flex animate-rise flex-col gap-6">
      <CaseCrumbs caseId={caseId} label={TEXT.assignTitle} />

      <QueryView query={requirements} loading={null}>
        {(data) =>
          data.status === 'resolved' ? (
            <Panel tone="info" size="sm" title={TEXT.ruleTitle}>
              {TEXT.ruleText(data.requiredSupervisorCount, data.categoryMinimums.primaryMinimum, data.categoryMinimums.coSupervisorMinimum)}
            </Panel>
          ) : (
            <Panel tone="warning" size="sm" title={TEXT.ruleMissingTitle}>
              {TEXT.ruleMissing}
              {data.missing?.length ? ` ${TEXT.missingItems(data.missing.map(humanise).join(', '))}` : ''}
            </Panel>
          )
        }
      </QueryView>

      <Card padding="lg">
        <h2 className="mb-4 text-body font-semibold text-fg">{TEXT.searchTitle}</h2>
        <Input aria-label={TEXT.searchEligible} placeholder={TEXT.searchEligible} leftIcon="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        <div className="mt-4">
          <QueryView query={directory} isEmpty={(list) => list.length === 0} empty={<p className="text-caption text-fg-muted">{TEXT.noEligible}</p>}>
            {(list) => (
              <ul className="flex flex-col divide-y divide-border">
                {list.map((item) => {
                  const chosen = team.find((member) => member.academicId === item.academicId);
                  return (
                    <li key={item.academicId} className="grid gap-3 py-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
                      <div className="min-w-0">
                        <p className="text-body text-fg">{item.displayName}</p>
                        <p className="text-caption text-fg-muted">{[item.title, item.department?.name, item.specialization].filter(Boolean).join(' · ')}</p>
                      </div>
                      <Button size="sm" variant={chosen?.responsibility === 'primary' ? 'primary' : 'secondary'} onClick={() => add(item, 'primary')}>
                        {TEXT.asPrimary}
                      </Button>
                      <Button
                        size="sm"
                        variant={chosen?.responsibility === 'co_supervisor' ? 'primary' : 'secondary'}
                        onClick={() => add(item, 'co_supervisor')}
                      >
                        {TEXT.asCo}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            )}
          </QueryView>
        </div>
        {(canAdd('internal') || canAdd('external')) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <p className="text-caption text-fg-muted">{TEXT.notListed}</p>
            <div className="flex flex-wrap gap-2">
              {canAdd('internal') && (
                <Button size="sm" variant="secondary" leftIcon="plus" onClick={() => setAdding('internal')}>
                  {TEXT.addNew}
                </Button>
              )}
              {canAdd('external') && (
                <Button size="sm" variant="secondary" leftIcon="plus" onClick={() => setAdding('external')}>
                  {TEXT.addExternal}
                </Button>
              )}
            </div>
          </div>
        )}
      </Card>

      {adding && (
        <InviteAcademicDialog
          key={adding}
          open
          affiliation={adding}
          initialName={query.trim()}
          onClose={() => setAdding(null)}
          onSent={(invite) => {
            const keep = (current: SentInvite[]) => [...current.filter((item) => item.email !== invite.email), invite];
            if (adding === 'external') setExternals(keep);
            else {
              setInvited(keep);
              directory.refetch();
            }
          }}
        />
      )}

      {externals.length > 0 && (
        <Panel tone="info" size="sm" title={TEXT.externalsTitle}>
          <p>{TEXT.externalsText}</p>
          <ul className="mt-2 list-disc pl-5">
            {externals.map((item) => (
              <li key={item.email}>{TEXT.invitedItem(item.name, item.email)}</li>
            ))}
          </ul>
        </Panel>
      )}

      {invited.length > 0 && (
        <Panel tone="info" size="sm" title={TEXT.invitedTitle}>
          <p>{TEXT.invitedText}</p>
          <ul className="mt-2 list-disc pl-5">
            {invited.map((item) => (
              <li key={item.email}>{TEXT.invitedItem(item.name, item.email)}</li>
            ))}
          </ul>
        </Panel>
      )}

      <Card padding="lg">
        <h2 className="mb-4 text-body font-semibold text-fg">{TEXT.teamTitle}</h2>
        {team.length === 0 ? (
          <p className="text-caption text-fg-muted">{TEXT.teamEmpty}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {team.map((member) => (
              <li key={member.academicId} className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-body text-fg">
                  {member.name} · {responsibilityLabel(member.responsibility)}
                </span>
                <Button size="sm" variant="ghost" onClick={() => setTeam((current) => current.filter((item) => item.academicId !== member.academicId))}>
                  {TEXT.remove}
                </Button>
              </li>
            ))}
          </ul>
        )}
        {problem && (
          <p role="alert" className="mt-4 text-caption text-danger">
            {problem}
          </p>
        )}
      </Card>

      <div className="flex justify-end gap-3">
        <Link to={buildPath(PATHS.graduateSchool.researchCase, { caseId })} className={buttonClasses({ variant: 'secondary' })}>
          {TEXT.cancel}
        </Link>
        <Button onClick={requestConfirm} disabled={!rule || team.length === 0}>
          {TEXT.confirmAssign}
        </Button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => void confirm()}
        pending={saving}
        title={TEXT.confirmAssignTitle}
        description={TEXT.confirmAssignText}
        summary={team.map((member) => `${member.name} (${responsibilityLabel(member.responsibility)})`).join(' · ')}
        tone="warning"
        icon="warning"
        confirmLabel={TEXT.confirm}
      />
    </div>
  );
}

// ---------------------------------------------------------------- reassign

export function GraduateSchoolReassignSupervisor({ caseId, supervisorId }: { caseId: string; supervisorId: string }) {
  const institutionId = useInstitutionId();
  const navigate = useNavigate();
  const toast = useToast();
  const supervisors = useCaseSupervisors(caseId);
  const researchCase = useResearchCase(caseId);
  const directory = useSupervisorDirectory('');
  const [replacement, setReplacement] = useState('');
  const [reason, setReason] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState('');
  const retry = useRef<{ fingerprint: string; key: string } | null>(null);

  const current = supervisors.data?.current.find((item) => item.id === supervisorId);
  const teamIds = new Set(supervisors.data?.current.map((item) => item.academicId) ?? []);
  const candidates = (directory.data ?? []).filter((item) => !teamIds.has(item.academicId));
  const replacementName = candidates.find((item) => item.academicId === replacement)?.displayName;

  const requestConfirm = (event: FormEvent) => {
    event.preventDefault();
    if (!replacement || !reason.trim()) {
      setProblem(TEXT.reassignMissing);
      return;
    }
    setProblem('');
    setConfirmOpen(true);
  };

  const confirm = async () => {
    const revision = researchCase.data?.revision;
    if (revision === undefined || !current) return;
    const input = { expectedRevision: revision, replacementAcademicId: replacement, reason };
    const fingerprint = JSON.stringify({ supervisorId, ...input });
    if (retry.current?.fingerprint !== fingerprint) retry.current = { fingerprint, key: crypto.randomUUID() };
    setSaving(true);
    try {
      await reassignSupervisor(institutionId, caseId, current.id, input, retry.current.key);
      retry.current = null;
      toast.success(TEXT.reassigned);
      void navigate(buildPath(PATHS.graduateSchool.researchCase, { caseId }));
    } catch (error) {
      setConfirmOpen(false);
      setProblem(writeError(error));
      researchCase.refetch();
      supervisors.refetch();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={requestConfirm} className="flex animate-rise flex-col gap-6">
      <CaseCrumbs caseId={caseId} label={TEXT.reassignTitle} />
      <QueryView query={supervisors}>
        {() =>
          current ? (
            <>
              <Card padding="lg">
                <h2 className="mb-4 text-body font-semibold text-fg">{TEXT.currentAssignment}</h2>
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <p className="text-body font-semibold text-fg">{current.displayName}</p>
                  <p className="text-caption text-fg-muted">
                    {responsibilityLabel(current.responsibility)} · {TEXT.assignedOn(new Date(current.assignedAt).toLocaleDateString())}
                  </p>
                </div>
              </Card>
              <Card padding="lg" className="flex flex-col gap-4">
                <Select
                  label={TEXT.replacement}
                  placeholder={TEXT.choose}
                  value={replacement}
                  onChange={(event) => setReplacement(event.target.value)}
                  options={candidates.map((item) => ({
                    value: item.academicId,
                    label: [item.displayName, item.department?.name, humanise(item.availability)].filter(Boolean).join(' · '),
                  }))}
                  searchable
                />
                <Textarea label={TEXT.reason} value={reason} onChange={(event) => setReason(event.target.value)} rows={3} maxLength={400} />
                <p className="text-caption text-fg-muted">{TEXT.reassignNote}</p>
                {problem && (
                  <p role="alert" className="text-caption text-danger">
                    {problem}
                  </p>
                )}
              </Card>
              <div className="flex justify-end gap-3">
                <Link to={buildPath(PATHS.graduateSchool.researchCase, { caseId })} className={buttonClasses({ variant: 'secondary' })}>
                  {TEXT.cancel}
                </Link>
                <Button type="submit">{TEXT.confirmReassign}</Button>
              </div>
              <ConfirmDialog
                open={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                onConfirm={() => void confirm()}
                pending={saving}
                title={TEXT.confirmReassignTitle}
                description={TEXT.confirmReassignText(current.displayName, replacementName ?? '')}
                summary={reason}
                tone="warning"
                icon="warning"
                confirmLabel={TEXT.reassign}
              />
            </>
          ) : (
            <EmptyState icon="supervisors" title={TEXT.assignmentGone} />
          )
        }
      </QueryView>
    </form>
  );
}
