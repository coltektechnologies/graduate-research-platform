import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { ApiError } from '@/shared/api';
import { humanise } from '@/shared/components/lifecycle';
import {
  Button,
  Card,
  ConfirmDialog,
  Dialog,
  EmptyState,
  Input,
  PageHeader,
  Panel,
  QueryView,
  Select,
  StatusBadge,
  Tabs,
  Textarea,
} from '@/shared/components/ui';
import { useAccess } from '@/shared/hooks/useAccess';
import { useQuery } from '@/shared/hooks/useQuery';
import { useToast } from '@/shared/hooks/useToast';
import {
  clearHold,
  getGraduationQueue,
  listGraduationRecords,
  listHolds,
  placeHold,
  isPreparation,
  recordGraduation,
  recordGraduationBulk,
  type AcademicYearOption,
  type BulkGraduationResult,
  type GraduationInput,
  type GraduationResult,
  type GraduationStep,
  type GraduationCandidate,
  type Hold,
} from '../api/completionApi';
import { COMPLETION_TEXT } from '../content/completion';
import { useInstitutionId } from '../hooks/useStudents';

const TEXT = COMPLETION_TEXT.graduation;
const HOLDS = COMPLETION_TEXT.holds;

const STATUS_TONE: Record<string, 'success' | 'warning' | 'info'> = { eligible: 'success', blocked: 'warning', graduated: 'info' };

function useDebounced(value: string, delay = 300): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

const errorText = (error: unknown) =>
  error instanceof ApiError && error.status === 409 ? COMPLETION_TEXT.conflict : error instanceof Error ? error.message : String(error);

/** Keeps one idempotency key per identical command, so a retry is not recorded twice. */
function useRetryKey() {
  const ref = useRef<{ fingerprint: string; key: string } | null>(null);
  return {
    keyFor: (fingerprint: string) => {
      if (ref.current?.fingerprint !== fingerprint) ref.current = { fingerprint, key: crypto.randomUUID() };
      return ref.current.key;
    },
    done: () => {
      ref.current = null;
    },
  };
}

// ---------------------------------------------------------------- page

export function GraduateSchoolGraduation() {
  const [tab, setTab] = useState<'queue' | 'records'>('queue');
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />
      <Tabs
        ariaLabel={TEXT.title}
        value={tab}
        onValueChange={setTab}
        items={[
          { value: 'queue', label: TEXT.queueTab, content: <GraduationQueuePanel /> },
          { value: 'records', label: TEXT.recordsTab, content: <GraduationRecordsPanel /> },
        ]}
      />
    </div>
  );
}

// ---------------------------------------------------------------- queue

function GraduationQueuePanel() {
  const institutionId = useInstitutionId();
  const toast = useToast();
  const access = useAccess();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const search = useDebounced(query);
  const queue = useQuery(`graduation-queue:${institutionId}:${search}:${status}`, () =>
    getGraduationQueue(institutionId, { q: search, status }),
  );
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [recording, setRecording] = useState<GraduationCandidate[] | null>(null);
  const [holdsFor, setHoldsFor] = useState<GraduationCandidate | null>(null);

  // Graduate School Staff or an Administrator prepares; only an Administrator confirms.
  const canConfirm = !access.live || access.hasRole('graduate_school_admin');
  const canRecord = canConfirm || access.can('graduation.prepare') || access.hasRole('graduate_school_staff');
  // Holds: scoped Graduate School Staff or an Administrator.
  const canHold = !access.live || access.hasRole('graduate_school_admin', 'graduate_school_staff');

  const toggle = (id: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="flex flex-col gap-4 pt-4">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select
          aria-label={TEXT.allStatuses}
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          options={[
            { value: '', label: TEXT.allStatuses },
            { value: 'eligible', label: TEXT.eligible },
            { value: 'blocked', label: TEXT.blocked },
          ]}
        />
      </div>

      <QueryView
        query={queue}
        error={{ title: TEXT.error }}
        isEmpty={(data) => data.items.length === 0}
        empty={<EmptyState icon="academicSetup" title={TEXT.empty} description={TEXT.emptyText} />}
      >
        {(data) => {
          const chosen = data.items.filter((item) => selected.has(item.enrolmentId) && item.availableActions.includes('bulk_record'));
          return (
            <>
              {canRecord && chosen.length > 0 && (
                <Card padding="md" className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-body text-fg">{TEXT.selected(chosen.length)}</span>
                  <Button size="sm" onClick={() => setRecording(chosen)}>
                    {canConfirm ? TEXT.recordSelected : TEXT.prepareSelected}
                  </Button>
                </Card>
              )}
              <ul className="flex flex-col gap-3">
                {data.items.map((item) => {
                  const bulkable = canRecord && item.availableActions.includes('bulk_record');
                  return (
                    <li key={item.enrolmentId}>
                      <Card padding="md" className="grid gap-3 md:grid-cols-[1.5rem_minmax(10rem,1.2fr)_minmax(10rem,1.5fr)_8rem_auto] md:items-center">
                        <input
                          type="checkbox"
                          className="size-4 accent-primary"
                          aria-label={TEXT.select(item.studentName)}
                          disabled={!bulkable}
                          checked={selected.has(item.enrolmentId)}
                          onChange={() => toggle(item.enrolmentId)}
                        />
                        <div className="min-w-0">
                          <h3 className="text-body font-semibold text-fg">
                            {item.caseId ? (
                              <Link to={buildPath(PATHS.graduateSchool.researchCase, { caseId: item.caseId })} className="hover:text-primary">
                                {item.studentName}
                              </Link>
                            ) : (
                              item.studentName
                            )}
                          </h3>
                          <p className="text-caption text-fg-muted">
                            {[item.identifiers[0]?.value, item.programmeName].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                        <p className="text-caption text-fg-muted">
                          {item.blockedReasons.length
                            ? item.blockedReasons.map(humanise).join(' · ')
                            : item.activeHolds.length
                              ? TEXT.activeHolds(item.activeHolds.length)
                              : '—'}
                        </p>
                        <StatusBadge tone={STATUS_TONE[item.status] ?? 'info'}>{humanise(item.status)}</StatusBadge>
                        <div className="flex flex-wrap gap-2 md:justify-end">
                          {canHold && (
                            <Button size="sm" variant="secondary" onClick={() => setHoldsFor(item)}>
                              {item.activeHolds.length ? `${TEXT.holds} (${item.activeHolds.length})` : TEXT.holds}
                            </Button>
                          )}
                          {canRecord && item.availableActions.includes('record') && (
                            <Button size="sm" onClick={() => setRecording([item])}>
                              {canConfirm ? TEXT.record : TEXT.prepare}
                            </Button>
                          )}
                        </div>
                      </Card>
                    </li>
                  );
                })}
              </ul>
              {recording && (
                <RecordGraduationDialog
                  candidates={recording}
                  confirm={canConfirm}
                  years={data.academicYearOptions}
                  onClose={() => setRecording(null)}
                  onDone={(message) => {
                    toast.success(message);
                    setRecording(null);
                    setSelected(new Set());
                    queue.refetch();
                  }}
                />
              )}
            </>
          );
        }}
      </QueryView>

      {holdsFor && (
        <HoldsDialog
          candidate={holdsFor}
          onClose={() => {
            setHoldsFor(null);
            queue.refetch();
          }}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- record

/** Blocked reasons from a single or bulk result, as one line. */
const resultProblem = (result: GraduationResult | BulkGraduationResult): string => {
  const reasons = 'processed' in result ? result.blocked.flatMap((item) => item.blockedReasons ?? []) : (result.blockedReasons ?? []);
  return [...new Set(reasons)].map(humanise).join(' · ');
};

function RecordGraduationDialog({
  candidates,
  confirm,
  years,
  onClose,
  onDone,
}: {
  candidates: GraduationCandidate[];
  /** Administrators prepare and confirm; Staff only prepare. */
  confirm: boolean;
  years: AcademicYearOption[];
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const institutionId = useInstitutionId();
  const toast = useToast();
  const [officialDate, setOfficialDate] = useState(new Date().toISOString().slice(0, 10));
  const [academicYearId, setAcademicYearId] = useState(years.length === 1 ? (years[0]?.id ?? '') : '');
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState('');
  const retry = useRetryKey();

  const submit = async () => {
    if (!officialDate || !academicYearId) {
      setProblem(TEXT.recordMissing);
      return;
    }
    const input: GraduationInput = { officialDate, academicYearId };
    const ids = candidates.map((item) => item.enrolmentId);
    const [single] = candidates;
    const send = (step: GraduationStep, key: string) =>
      candidates.length === 1 && single
        ? recordGraduation(institutionId, single, input, step, key)
        : recordGraduationBulk(institutionId, candidates, input, step, key);
    setSaving(true);
    setProblem('');
    try {
      const prepared = await send({ action: 'prepare' }, retry.keyFor(JSON.stringify({ step: 'prepare', input, ids })));
      if (!isPreparation(prepared)) {
        // The backend answered with a result straight away (for example, now blocked).
        retry.done();
        setProblem(resultProblem(prepared) || TEXT.bulkBlocked(candidates.length));
        return;
      }
      if (!confirm) {
        retry.done();
        onDone(TEXT.prepared(prepared.entries.length));
        return;
      }
      const result = await send(
        { action: 'confirm', preparationId: prepared.preparationId },
        retry.keyFor(JSON.stringify({ step: 'confirm', id: prepared.preparationId })),
      );
      retry.done();
      if (isPreparation(result)) {
        onDone(TEXT.prepared(result.entries.length));
      } else if ('processed' in result) {
        if (result.blocked.length) toast.warning(TEXT.bulkBlocked(result.blocked.length));
        if (result.failed.length) toast.error(TEXT.bulkFailed(result.failed.length));
        onDone(TEXT.recorded(result.processed.length));
      } else if (result.status === 'graduated') {
        onDone(TEXT.recorded(1));
      } else {
        setProblem(resultProblem(result) || TEXT.bulkBlocked(1));
      }
    } catch (error) {
      setProblem(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ConfirmDialog
      open
      onClose={onClose}
      onConfirm={() => void submit()}
      pending={saving}
      confirmDisabled={years.length === 0}
      title={confirm ? TEXT.recordTitle : TEXT.prepareTitle}
      description={confirm ? TEXT.recordText : TEXT.prepareText}
      summary={candidates.map((item) => item.studentName).join(' · ')}
      tone="warning"
      icon="warning"
      confirmLabel={confirm ? TEXT.record : TEXT.prepare}
    >
      <div className="flex flex-col gap-3">
        {years.length === 0 ? (
          <Panel tone="warning" size="sm">
            {TEXT.noYears}
          </Panel>
        ) : (
          <>
            <Input type="date" label={TEXT.officialDate} value={officialDate} onChange={(event) => setOfficialDate(event.target.value)} />
            <Select
              label={TEXT.academicYear}
              placeholder={TEXT.choose}
              value={academicYearId}
              onChange={(event) => setAcademicYearId(event.target.value)}
              options={years.map((year) => ({ value: year.id, label: year.label }))}
            />
          </>
        )}
        {problem && (
          <p role="alert" className="text-caption text-danger">
            {problem}
          </p>
        )}
      </div>
    </ConfirmDialog>
  );
}

// ---------------------------------------------------------------- holds

function HoldsDialog({ candidate, onClose }: { candidate: GraduationCandidate; onClose: () => void }) {
  const institutionId = useInstitutionId();
  const toast = useToast();
  const holds = useQuery(`holds:${institutionId}:${candidate.enrolmentId}`, () => listHolds(institutionId, candidate.enrolmentId));
  const [type, setType] = useState<string>(HOLDS.types[0].value);
  const [reason, setReason] = useState('');
  const [clearing, setClearing] = useState<Hold | null>(null);
  const [resolution, setResolution] = useState('');
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState('');
  const retry = useRetryKey();

  const place = async () => {
    if (!reason.trim()) {
      setProblem(HOLDS.missingReason);
      return;
    }
    const input = { type, reason: reason.trim() };
    setSaving(true);
    setProblem('');
    try {
      await placeHold(institutionId, candidate.enrolmentId, input, retry.keyFor(JSON.stringify(input)));
      retry.done();
      setReason('');
      toast.success(HOLDS.placed);
      holds.refetch();
    } catch (error) {
      setProblem(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const clear = async () => {
    if (!clearing) return;
    if (!resolution.trim()) {
      setProblem(HOLDS.missingResolution);
      return;
    }
    setSaving(true);
    setProblem('');
    try {
      await clearHold(institutionId, candidate.enrolmentId, clearing, resolution.trim(), retry.keyFor(`${clearing.id}:${clearing.revision}:${resolution}`));
      retry.done();
      setClearing(null);
      setResolution('');
      toast.success(HOLDS.clearedToast);
      holds.refetch();
    } catch (error) {
      setProblem(errorText(error));
      holds.refetch();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      size="lg"
      title={HOLDS.title(candidate.studentName)}
      description={HOLDS.description}
      footer={
        <Button variant="secondary" onClick={onClose}>
          {HOLDS.close}
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        <QueryView query={holds} isEmpty={(list) => list.length === 0} empty={<p className="text-caption text-fg-muted">{HOLDS.none}</p>}>
          {(list) => (
            <ul className="flex flex-col divide-y divide-border">
              {list.map((hold) => (
                <li key={hold.id} className="flex flex-col gap-2 py-3 first:pt-0">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-body text-fg">
                        {humanise(hold.type)} · {hold.reason}
                      </p>
                      <p className="text-caption text-fg-muted">
                        {HOLDS.placedOn(new Date(hold.effectiveAt).toLocaleDateString())}
                        {hold.resolutionNote ? ` · ${hold.resolutionNote}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge tone={hold.status === 'active' ? 'warning' : 'neutral'}>
                        {hold.status === 'active' ? HOLDS.active : HOLDS.cleared}
                      </StatusBadge>
                      {hold.status === 'active' && clearing?.id !== hold.id && (
                        <Button size="sm" variant="ghost" onClick={() => setClearing(hold)}>
                          {HOLDS.clear}
                        </Button>
                      )}
                    </div>
                  </div>
                  {clearing?.id === hold.id && (
                    <div className="flex flex-col gap-2">
                      <Textarea label={HOLDS.resolution} rows={2} maxLength={2000} value={resolution} onChange={(event) => setResolution(event.target.value)} />
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="ghost" onClick={() => setClearing(null)}>
                          {HOLDS.close}
                        </Button>
                        <Button size="sm" loading={saving} onClick={() => void clear()}>
                          {HOLDS.confirmClear}
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </QueryView>

        <Card padding="md" className="flex flex-col gap-3">
          <h3 className="text-body font-semibold text-fg">{HOLDS.placeTitle}</h3>
          <Select label={HOLDS.type} value={type} onChange={(event) => setType(event.target.value)} options={[...HOLDS.types]} />
          <Textarea label={HOLDS.reason} rows={2} maxLength={2000} value={reason} onChange={(event) => setReason(event.target.value)} />
          <div className="flex justify-end">
            <Button size="sm" loading={saving && !clearing} onClick={() => void place()}>
              {HOLDS.place}
            </Button>
          </div>
        </Card>

        {problem && (
          <p role="alert" className="text-caption text-danger">
            {problem}
          </p>
        )}
      </div>
    </Dialog>
  );
}

// ---------------------------------------------------------------- records

function GraduationRecordsPanel() {
  const institutionId = useInstitutionId();
  const [query, setQuery] = useState('');
  const search = useDebounced(query);
  const records = useQuery(`graduation-records:${institutionId}:${search}`, () => listGraduationRecords(institutionId, search));

  return (
    <div className="flex flex-col gap-4 pt-4">
      <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      <QueryView
        query={records}
        error={{ title: TEXT.error }}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="academicSetup" title={TEXT.recordsEmpty} />}
      >
        {(list) => (
          <ul className="flex flex-col gap-3">
            {list.map((record) => (
              <li key={record.id}>
                <Card padding="md" className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-body font-semibold text-fg">{record.studentName}</p>
                    <p className="text-caption text-fg-muted">{`${record.programmeName} · ${record.qualificationLevel}`}</p>
                  </div>
                  <p className="text-caption text-fg">{TEXT.recordedOn(record.officialDate, record.academicYearLabel)}</p>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </QueryView>
    </div>
  );
}
