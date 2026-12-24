import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { humanise, stageLabel } from '@/shared/components/lifecycle';
import {
  Button,
  buttonClasses,
  Card,
  DescriptionList,
  EmptyState,
  Input,
  PageHeader,
  Panel,
  QueryView,
  Select,
  SkeletonDetail,
  SkeletonList,
  StatusBadge,
  Switch,
  Textarea,
} from '@/shared/components/ui';
import { useQuery } from '@/shared/hooks/useQuery';
import { useToast } from '@/shared/hooks/useToast';
import { dataChanges } from '@/shared/utils/emitter';
import { formatDateTime } from '@/shared/utils/format';
import { browseAcademics, type Academic } from '../api/casesApi';
import {
  addSlots,
  cancelSession,
  createSession,
  getAttempt,
  getAttemptReportLink,
  getSession,
  listAcademicYears,
  listEligibility,
  listSessions,
  listTerms,
  OUTCOME_CATEGORIES,
  postponeSession,
  publishSession,
  recordAttemptEvent,
  recordOutcome,
  removeSlot,
  replacePanelMember,
  rescheduleSlot,
  updateSession,
  updateSlot,
  uploadDefenseReport,
  type AttemptEvent,
  type DefenseAttempt,
  type DefenseSlot,
  type OutcomeCategory,
  type PanelInput,
  type PanelMember,
  type SessionDetail,
  type SessionInput,
} from '../api/defensesApi';
import { SESSION_TONES, SESSIONS_TEXT } from '../content/defenseSessions';
import { useInstitutionId } from '../hooks/useStudents';
import { errorText, isMissing, useRetryKey } from './examinationHelpers';
import { CommandButton, NotFound } from './ExaminationShared';

const TEXT = SESSIONS_TEXT;
const P = PATHS.graduateSchool;
const subscribe = dataChanges.subscribe;

// ---------------------------------------------------------------- helpers

/** The backend lists permitted actions; names are matched loosely so a prefix or suffix does not hide one. */
const can = (actions: readonly string[], action: string) => actions.some((item) => item.includes(action));

const pad = (n: number) => String(n).padStart(2, '0');
/** ISO timestamp to the value a datetime-local input expects, in local time. */
const toLocal = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const fromLocal = (value: string) => new Date(value).toISOString();
const timesValid = (start: string, end: string) => start !== '' && end !== '' && new Date(end) > new Date(start);

const when = (start: string, end: string) => {
  const s = new Date(start);
  const e = new Date(end);
  const time = (d: Date) => d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  return `${s.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}, ${time(s)}–${time(e)}`;
};

function Status({ value }: { value: string }) {
  return <StatusBadge tone={SESSION_TONES[value] ?? 'neutral'}>{humanise(value)}</StatusBadge>;
}

function TimeFields({ start, end, setStart, setEnd }: { start: string; end: string; setStart: (v: string) => void; setEnd: (v: string) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input label={TEXT.common.starts} type="datetime-local" size="md" value={start} onChange={(e) => setStart(e.target.value)} />
      <Input
        label={TEXT.common.ends}
        type="datetime-local"
        size="md"
        min={start || undefined}
        value={end}
        error={start && end && !timesValid(start, end) ? TEXT.common.timesError : undefined}
        onChange={(e) => setEnd(e.target.value)}
      />
    </div>
  );
}

/** The academic directory, used to pick panels and to show panel names. */
function useAcademics(institutionId: string) {
  const query = useQuery(`defense-academics:${institutionId}`, () => browseAcademics(institutionId, {}));
  const names = useMemo(() => new Map((query.data ?? []).map((item) => [item.academicId, item.displayName])), [query.data]);
  return { list: query.data ?? [], loading: query.status === 'loading', nameOf: (id: string) => names.get(id) ?? id.slice(0, 8) };
}

function PanelPicker({ academics, loading, value, onChange }: { academics: Academic[]; loading: boolean; value: PanelInput; onChange: (next: PanelInput) => void }) {
  const [filter, setFilter] = useState('');
  const needle = filter.trim().toLowerCase();
  const shown = academics.filter((item) => item.academicId !== value.chairId && (!needle || item.displayName.toLowerCase().includes(needle)));

  const toggle = (id: string) =>
    onChange({ ...value, memberIds: value.memberIds.includes(id) ? value.memberIds.filter((item) => item !== id) : [...value.memberIds, id] });

  return (
    <div className="flex flex-col gap-3">
      <Select
        label={TEXT.panel.chair}
        size="md"
        options={[{ value: '', label: loading ? TEXT.panel.loading : TEXT.panel.pickChair }, ...academics.map((item) => ({ value: item.academicId, label: item.displayName }))]}
        value={value.chairId ?? ''}
        onChange={(e) => onChange({ chairId: e.target.value || null, memberIds: value.memberIds.filter((id) => id !== e.target.value) })}
      />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 type-label text-fg">{TEXT.panel.members}</legend>
        <Input aria-label={TEXT.panel.search} placeholder={TEXT.panel.search} size="sm" leftIcon="search" value={filter} onChange={(e) => setFilter(e.target.value)} />
        <div className="flex max-h-48 flex-col gap-1 overflow-y-auto rounded-md border border-border p-2">
          {shown.length === 0 ? (
            <p className="type-caption text-fg-muted">{loading ? TEXT.panel.loading : TEXT.panel.none}</p>
          ) : (
            shown.map((item) => (
              <label key={item.academicId} className="flex cursor-pointer items-center gap-2 rounded-sm px-1 py-1 hover:bg-surface-muted">
                <input type="checkbox" checked={value.memberIds.includes(item.academicId)} onChange={() => toggle(item.academicId)} />
                <span className="type-caption text-fg">{item.displayName}</span>
                {item.affiliation === 'external' && <span className="type-caption text-fg-muted">· {humanise(item.affiliation)}</span>}
              </label>
            ))
          )}
        </div>
      </fieldset>
    </div>
  );
}

const panelOf = (members: PanelMember[]): PanelInput => ({
  chairId: members.find((item) => item.role === 'chair' && !item.endedAt)?.memberId ?? null,
  memberIds: members.filter((item) => item.role !== 'chair' && !item.endedAt).map((item) => item.memberId),
});

function PanelList({ members, nameOf }: { members: PanelMember[]; nameOf: (id: string) => string }) {
  const current = members.filter((item) => !item.endedAt);
  if (current.length === 0) return <span className="type-caption text-fg-muted">{TEXT.session.noPanel}</span>;
  return (
    <span className="type-caption text-fg">
      {current.map((item) => `${nameOf(item.memberId)}${item.role === 'chair' ? ` (${TEXT.session.chair})` : ''}`).join(', ')}
    </span>
  );
}

// ---------------------------------------------------------------- session list

const STATUS_FILTERS = ['', 'draft', 'published', 'postponed', 'cancelled', 'completed'];

export function GraduateSchoolDefenseSessions() {
  const institutionId = useInstitutionId();
  const [status, setStatus] = useState('');
  const sessions = useQuery(`defense-sessions:${institutionId}:${status}`, () => listSessions(institutionId, status), subscribe);

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.list.title}
        description={TEXT.list.description}
        breadcrumbs={[{ label: TEXT.list.queue, to: P.defenses }, { label: TEXT.list.title }]}
        actions={
          <Link to={P.scheduleDefense} className={buttonClasses({ size: 'sm' })}>
            {TEXT.list.create}
          </Link>
        }
      />
      <Select
        label={TEXT.list.status}
        size="md"
        containerClassName="max-w-xs"
        options={STATUS_FILTERS.map((value) => ({ value, label: value ? humanise(value) : TEXT.list.all }))}
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      />
      <QueryView
        query={sessions}
        loading={<SkeletonList rows={4} />}
        error={{ title: TEXT.common.loadError }}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="defenses" title={TEXT.list.empty} description={TEXT.list.emptyText} filtered={status !== ''} onClearFilters={() => setStatus('')} />}
      >
        {(list) => (
          <ul className="flex flex-col gap-3">
            {[...list]
              .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt))
              .map((session) => (
                <li key={session.id}>
                  <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(14rem,1.5fr)_auto_minmax(6rem,0.6fr)_minmax(10rem,1fr)_7.5rem] md:items-center">
                    <p className="text-body font-semibold text-fg">{when(session.startsAt, session.endsAt)}</p>
                    <Status value={session.status} />
                    <p className="text-caption text-fg-muted">{TEXT.list.slots(session.slotCount)}</p>
                    <p className="text-caption text-fg">{session.venue}</p>
                    <Link to={buildPath(P.defense, { defenseId: session.id })} className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}>
                      {TEXT.common.open}
                    </Link>
                  </Card>
                </li>
              ))}
          </ul>
        )}
      </QueryView>
    </div>
  );
}

// ---------------------------------------------------------------- session form

function SessionFields({ institutionId, value, onChange }: { institutionId: string; value: SessionInput & { start: string; end: string }; onChange: (next: SessionInput & { start: string; end: string }) => void }) {
  const years = useQuery(`academic-years:${institutionId}`, () => listAcademicYears(institutionId));
  const terms = useQuery(`terms:${institutionId}:${value.academicYearId}`, () => (value.academicYearId ? listTerms(institutionId, value.academicYearId) : Promise.resolve([])));

  return (
    <div className="flex flex-col gap-4">
      {years.status === 'error' && (
        <Panel tone="warning" size="sm" icon>
          {TEXT.create.calendarError}
        </Panel>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={TEXT.create.year}
          size="md"
          options={[{ value: '', label: TEXT.create.pickYear }, ...(years.data ?? []).map((year) => ({ value: year.id, label: year.isCurrent ? `${year.label} (current)` : year.label }))]}
          value={value.academicYearId}
          onChange={(e) => onChange({ ...value, academicYearId: e.target.value, termId: '' })}
        />
        <Select
          label={TEXT.create.term}
          size="md"
          disabled={!value.academicYearId}
          options={[{ value: '', label: TEXT.create.pickTerm }, ...(terms.data ?? []).map((term) => ({ value: term.id, label: term.isCurrent ? `${term.label} (current)` : term.label }))]}
          value={value.termId}
          onChange={(e) => onChange({ ...value, termId: e.target.value })}
        />
      </div>
      <TimeFields start={value.start} end={value.end} setStart={(start) => onChange({ ...value, start })} setEnd={(end) => onChange({ ...value, end })} />
      <Input label={TEXT.create.venue} size="md" placeholder={TEXT.create.venuePlaceholder} value={value.venue} onChange={(e) => onChange({ ...value, venue: e.target.value })} />
    </div>
  );
}

const formReady = (value: SessionInput & { start: string; end: string }) =>
  value.academicYearId !== '' && value.termId !== '' && value.venue.trim() !== '' && timesValid(value.start, value.end);

const toInput = (value: SessionInput & { start: string; end: string }): SessionInput => ({
  academicYearId: value.academicYearId,
  termId: value.termId,
  venue: value.venue,
  startsAt: fromLocal(value.start),
  endsAt: fromLocal(value.end),
});

export function GraduateSchoolDefenseSessionCreate() {
  const institutionId = useInstitutionId();
  const navigate = useNavigate();
  const toast = useToast();
  const retry = useRetryKey();
  const [value, setValue] = useState({ academicYearId: '', termId: '', venue: '', start: '', end: '', startsAt: '', endsAt: '' });
  const [pending, setPending] = useState(false);

  const submit = async () => {
    if (!formReady(value)) {
      toast.warning(TEXT.create.title, TEXT.create.required);
      return;
    }
    setPending(true);
    const input = toInput(value);
    try {
      const created = await createSession(institutionId, input, retry.keyFor(JSON.stringify(input)));
      retry.done();
      toast.success(TEXT.create.created);
      void navigate(buildPath(P.defense, { defenseId: created.id }));
    } catch (error) {
      toast.error(TEXT.create.title, errorText(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.create.title} description={TEXT.create.description} breadcrumbs={[{ label: TEXT.list.title, to: P.defenseSessions }, { label: TEXT.create.title }]} />
      <Card padding="lg" className="flex flex-col gap-5">
        <SessionFields institutionId={institutionId} value={value} onChange={setValue} />
        <p className="type-caption text-fg-muted">{TEXT.create.rulesNote}</p>
        <div className="flex justify-end">
          <Button loading={pending} onClick={() => void submit()}>
            {TEXT.create.submit}
          </Button>
        </div>
      </Card>
    </div>
  );
}

// ---------------------------------------------------------------- session detail

function EditDetails({ institutionId, session, onDone }: { institutionId: string; session: SessionDetail; onDone: () => void }) {
  const [value, setValue] = useState({
    academicYearId: session.academicYearId,
    termId: session.termId,
    venue: session.venue,
    start: toLocal(session.startsAt),
    end: toLocal(session.endsAt),
    startsAt: session.startsAt,
    endsAt: session.endsAt,
  });
  return (
    <CommandButton
      variant="secondary"
      size="sm"
      title={TEXT.session.edit}
      description={TEXT.create.description}
      success={TEXT.session.saved}
      confirmLabel={TEXT.common.save}
      disabled={!formReady(value)}
      run={(key) => updateSession(institutionId, session, toInput(value), key)}
      body={<SessionFields institutionId={institutionId} value={value} onChange={setValue} />}
      onDone={onDone}
    >
      {TEXT.session.edit}
    </CommandButton>
  );
}

function ReasonCommand({ label, title, description, success, run, onDone, variant = 'secondary' }: { label: string; title: string; description: string; success: string; run: (reason: string, key: string) => Promise<unknown>; onDone: () => void; variant?: 'secondary' | 'danger' }) {
  const [reason, setReason] = useState('');
  return (
    <CommandButton
      variant={variant}
      tone="warning"
      title={title}
      description={description}
      success={success}
      disabled={reason.trim() === ''}
      run={(key) => run(reason, key)}
      body={<Textarea label={TEXT.common.reason} hint={TEXT.common.reasonHint} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />}
      onDone={onDone}
    >
      {label}
    </CommandButton>
  );
}

function AddSlot({ institutionId, session, academics, onDone }: { institutionId: string; session: SessionDetail; academics: ReturnType<typeof useAcademics>; onDone: () => void }) {
  const toast = useToast();
  const retry = useRetryKey();
  const ready = useQuery(`defense-ready:${institutionId}`, () => listEligibility(institutionId), subscribe);
  const [caseId, setCaseId] = useState('');
  const [start, setStart] = useState(toLocal(session.startsAt));
  const [end, setEnd] = useState('');
  const [panel, setPanel] = useState<PanelInput>({ chairId: null, memberIds: [] });
  const [pending, setPending] = useState(false);
  const scheduled = new Set(session.slots.map((slot) => slot.caseId));
  const choices = (ready.data ?? []).filter((row) => row.eligible && row.canSchedule && !scheduled.has(row.id));

  const submit = async () => {
    if (!caseId || !timesValid(start, end) || !panel.chairId) {
      toast.warning(TEXT.slots.addTitle, TEXT.slots.required);
      return;
    }
    setPending(true);
    const slot = { caseId, startsAt: fromLocal(start), endsAt: fromLocal(end), panel };
    try {
      await addSlots(institutionId, session, [slot], retry.keyFor(JSON.stringify([session.revision, slot])));
      retry.done();
      toast.success(TEXT.slots.added);
      setCaseId('');
      setPanel({ chairId: null, memberIds: [] });
      onDone();
    } catch (error) {
      toast.error(TEXT.slots.addTitle, errorText(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <div>
        <h2 className="text-body font-semibold text-fg">{TEXT.slots.addTitle}</h2>
        <p className="mt-1 text-caption text-fg-muted">{TEXT.slots.addText}</p>
      </div>
      {ready.status === 'success' && choices.length === 0 ? (
        <Panel tone="info" size="sm">
          {TEXT.slots.noneReady}
        </Panel>
      ) : (
        <>
          <Select
            label={TEXT.slots.student}
            size="md"
            options={[{ value: '', label: TEXT.slots.pickStudent }, ...choices.map((row) => ({ value: row.id, label: `${row.name} · ${row.programme}${row.attemptNumber ? ` · ${TEXT.session.attempt(row.attemptNumber + 1)}` : ''}` }))]}
            value={caseId}
            onChange={(e) => setCaseId(e.target.value)}
          />
          <TimeFields start={start} end={end} setStart={setStart} setEnd={setEnd} />
          <PanelPicker academics={academics.list} loading={academics.loading} value={panel} onChange={setPanel} />
          <div className="flex justify-end">
            <Button loading={pending} onClick={() => void submit()}>
              {TEXT.slots.add}
            </Button>
          </div>
        </>
      )}
    </Card>
  );
}

function SlotActions({ institutionId, session, slot, academics, onDone }: { institutionId: string; session: SessionDetail; slot: DefenseSlot; academics: ReturnType<typeof useAcademics>; onDone: () => void }) {
  const draft = session.status === 'draft';
  const published = session.status === 'published' || session.status === 'postponed';
  const [start, setStart] = useState(toLocal(slot.startsAt));
  const [end, setEnd] = useState(toLocal(slot.endsAt));
  const [panel, setPanel] = useState<PanelInput>(panelOf(slot.panel));
  const [reason, setReason] = useState('');
  const [target, setTarget] = useState('');
  const others = useQuery(`defense-sessions:${institutionId}:targets`, () => (published ? listSessions(institutionId) : Promise.resolve([])));
  const current = slot.panel.filter((item) => !item.endedAt);
  const [outgoing, setOutgoing] = useState(current[0]?.memberId ?? '');
  const [incoming, setIncoming] = useState('');
  const [role, setRole] = useState<'chair' | 'member'>(current[0]?.role === 'chair' ? 'chair' : 'member');

  const reasonField = <Textarea label={TEXT.common.reason} hint={TEXT.common.reasonHint} rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />;

  if (!session.canManage) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {draft && (
        <>
          <CommandButton
            variant="secondary"
            size="sm"
            title={TEXT.slots.editTitle}
            description={TEXT.slots.addText}
            success={TEXT.slots.edited}
            confirmLabel={TEXT.common.save}
            disabled={!timesValid(start, end) || !panel.chairId}
            run={(key) => updateSlot(institutionId, slot, { caseId: slot.caseId, startsAt: fromLocal(start), endsAt: fromLocal(end), panel }, key)}
            body={
              <div className="flex flex-col gap-4">
                <TimeFields start={start} end={end} setStart={setStart} setEnd={setEnd} />
                <PanelPicker academics={academics.list} loading={academics.loading} value={panel} onChange={setPanel} />
              </div>
            }
            onDone={onDone}
          >
            {TEXT.slots.edit}
          </CommandButton>
          <ReasonCommand label={TEXT.slots.remove} title={TEXT.slots.removeTitle} description={TEXT.slots.removeText} success={TEXT.slots.removed} run={(text, key) => removeSlot(institutionId, slot, text, key)} onDone={onDone} />
        </>
      )}
      {published && (
        <>
          <CommandButton
            variant="secondary"
            size="sm"
            tone="warning"
            title={TEXT.slots.rescheduleTitle}
            description={TEXT.slots.rescheduleText}
            success={TEXT.slots.rescheduled}
            disabled={!timesValid(start, end) || !panel.chairId || reason.trim() === ''}
            run={(key) => rescheduleSlot(institutionId, slot, { ...(target ? { targetSessionId: target } : {}), startsAt: fromLocal(start), endsAt: fromLocal(end), panel }, reason, key)}
            body={
              <div className="flex flex-col gap-4">
                <Select
                  label={TEXT.slots.targetSession}
                  size="md"
                  options={[
                    { value: '', label: TEXT.slots.sameSession },
                    ...(others.data ?? []).filter((item) => item.id !== session.id && (item.status === 'draft' || item.status === 'published')).map((item) => ({ value: item.id, label: `${when(item.startsAt, item.endsAt)} · ${item.venue}` })),
                  ]}
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                />
                <TimeFields start={start} end={end} setStart={setStart} setEnd={setEnd} />
                <PanelPicker academics={academics.list} loading={academics.loading} value={panel} onChange={setPanel} />
                {reasonField}
              </div>
            }
            onDone={onDone}
          >
            {TEXT.slots.reschedule}
          </CommandButton>
          {current.length > 0 && (
            <CommandButton
              variant="secondary"
              size="sm"
              tone="warning"
              title={TEXT.slots.replaceTitle}
              description={TEXT.slots.replaceText}
              success={TEXT.slots.replaced}
              disabled={!outgoing || !incoming || incoming === outgoing || reason.trim() === ''}
              run={(key) => replacePanelMember(institutionId, slot, { outgoingMemberId: outgoing, incomingMemberId: incoming, role }, reason, key)}
              body={
                <div className="flex flex-col gap-4">
                  <Select
                    label={TEXT.slots.outgoing}
                    size="md"
                    options={current.map((item) => ({ value: item.memberId, label: `${academics.nameOf(item.memberId)} (${humanise(item.role)})` }))}
                    value={outgoing}
                    onChange={(e) => {
                      setOutgoing(e.target.value);
                      setRole(current.find((item) => item.memberId === e.target.value)?.role === 'chair' ? 'chair' : 'member');
                    }}
                  />
                  <Select
                    label={TEXT.slots.incoming}
                    size="md"
                    options={[{ value: '', label: TEXT.panel.pickChair }, ...academics.list.filter((item) => !current.some((member) => member.memberId === item.academicId)).map((item) => ({ value: item.academicId, label: item.displayName }))]}
                    value={incoming}
                    onChange={(e) => setIncoming(e.target.value)}
                  />
                  <Select
                    label={TEXT.slots.role}
                    size="md"
                    options={[
                      { value: 'chair', label: TEXT.session.chair },
                      { value: 'member', label: TEXT.session.member },
                    ]}
                    value={role}
                    onChange={(e) => setRole(e.target.value === 'chair' ? 'chair' : 'member')}
                  />
                  {reasonField}
                </div>
              }
              onDone={onDone}
            >
              {TEXT.slots.replace}
            </CommandButton>
          )}
        </>
      )}
    </div>
  );
}

function SessionBody({ institutionId, session, onDone }: { institutionId: string; session: SessionDetail; onDone: () => void }) {
  const academics = useAcademics(institutionId);
  const actions = session.availableActions;

  return (
    <>
      <Card padding="lg" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-body font-semibold text-fg">{TEXT.session.details}</h2>
          {session.canManage && session.status === 'draft' && can(actions, 'edit') && <EditDetails institutionId={institutionId} session={session} onDone={onDone} />}
        </div>
        <DescriptionList
          items={[
            { label: TEXT.common.starts, value: when(session.startsAt, session.endsAt) },
            { label: TEXT.session.venue, value: session.venue },
          ]}
        />
        {session.canManage ? (
          <div className="flex flex-wrap gap-3">
            {can(actions, 'publish') && (
              <CommandButton title={TEXT.session.publishTitle} description={TEXT.session.publishText} success={TEXT.session.published} run={(key) => publishSession(institutionId, session, key)} onDone={onDone}>
                {TEXT.session.publish}
              </CommandButton>
            )}
            {can(actions, 'postpone') && (
              <ReasonCommand label={TEXT.session.postpone} title={TEXT.session.postponeTitle} description={TEXT.session.postponeText} success={TEXT.session.postponed} run={(reason, key) => postponeSession(institutionId, session, reason, key)} onDone={onDone} />
            )}
            {can(actions, 'cancel') && (
              <ReasonCommand variant="danger" label={TEXT.session.cancelSession} title={TEXT.session.cancelTitle} description={TEXT.session.cancelText} success={TEXT.session.cancelled} run={(reason, key) => cancelSession(institutionId, session, reason, key)} onDone={onDone} />
            )}
          </div>
        ) : (
          <p className="type-caption text-fg-muted">{TEXT.session.readOnly}</p>
        )}
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="type-section text-fg">{TEXT.session.slotsTitle}</h2>
        {session.slots.length === 0 ? (
          <p className="text-caption text-fg-muted">{TEXT.session.noSlots}</p>
        ) : (
          [...session.slots]
            .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
            .map((slot) => (
              <Card key={slot.id} padding="md" className="flex flex-col gap-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-body font-semibold text-fg">{slot.studentName}</h3>
                    <p className="text-caption text-fg-muted">{slot.title}</p>
                    <p className="mt-1 text-caption text-fg">
                      {when(slot.startsAt, slot.endsAt)} · {TEXT.session.attempt(slot.number)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Status value={slot.status} />
                    <Link to={buildPath(P.defenseOutcome, { defenseId: session.id, studentId: slot.attemptId })} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                      {TEXT.session.openAttempt}
                    </Link>
                  </div>
                </div>
                <p className="text-caption text-fg-muted">
                  {TEXT.session.panel}: <PanelList members={slot.panel} nameOf={academics.nameOf} />
                </p>
                <SlotActions institutionId={institutionId} session={session} slot={slot} academics={academics} onDone={onDone} />
              </Card>
            ))
        )}
      </section>

      {session.canManage && session.status === 'draft' && can(actions, 'add') && <AddSlot institutionId={institutionId} session={session} academics={academics} onDone={onDone} />}

      {session.history.length > 0 && (
        <Card padding="lg" className="flex flex-col gap-2">
          <h2 className="text-body font-semibold text-fg">{TEXT.session.history}</h2>
          <ul className="flex flex-col gap-1">
            {[...session.history].reverse().map((entry) => (
              <li key={entry.id} className="text-caption text-fg-muted">
                <span className="text-fg">{humanise(entry.action)}</span> · {formatDateTime(entry.createdAt)}
                {entry.reason ? ` · ${entry.reason}` : ''}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

export function GraduateSchoolDefenseSession({ sessionId }: { sessionId: string }) {
  const institutionId = useInstitutionId();
  const session = useQuery(`defense-session:${institutionId}:${sessionId}`, () => getSession(institutionId, sessionId), subscribe);

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.session.title}
        description={session.data ? when(session.data.startsAt, session.data.endsAt) : undefined}
        breadcrumbs={[{ label: TEXT.list.title, to: P.defenseSessions }, { label: TEXT.session.title }]}
        actions={session.data ? <Status value={session.data.status} /> : undefined}
      />
      {isMissing(session.error) ? (
        <NotFound />
      ) : (
        <QueryView query={session} loading={<SkeletonDetail />} error={{ title: TEXT.common.loadError }}>
          {(data) => <SessionBody institutionId={institutionId} session={data} onDone={session.refetch} />}
        </QueryView>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- attempt and outcome

function EventButtons({ institutionId, attempt, onDone }: { institutionId: string; attempt: DefenseAttempt; onDone: () => void }) {
  const events: AttemptEvent[] = ['no_show', 'adjourned', 'reconvened'];
  const allowed = events.filter((event) => can(attempt.availableActions, event) || (attempt.availableActions.length === 0 && attempt.canRecordOutcome));
  if (allowed.length === 0) return null;
  return (
    <Card padding="lg" className="flex flex-col gap-3">
      <div>
        <h2 className="text-body font-semibold text-fg">{TEXT.attempt.events}</h2>
        <p className="mt-1 text-caption text-fg-muted">{TEXT.attempt.eventsText}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {allowed.map((event) => (
          <ReasonCommand
            key={event}
            label={TEXT.attempt.event[event]}
            title={TEXT.attempt.eventTitle(TEXT.attempt.event[event])}
            description={TEXT.attempt.eventsText}
            success={TEXT.attempt.eventRecorded}
            run={(reason, key) => recordAttemptEvent(institutionId, attempt, event, reason, key)}
            onDone={onDone}
          />
        ))}
      </div>
    </Card>
  );
}

function OutcomeForm({ institutionId, attempt, nameOf, onDone }: { institutionId: string; attempt: DefenseAttempt; nameOf: (id: string) => string; onDone: () => void }) {
  const toast = useToast();
  const panel = attempt.panel.filter((item) => !item.endedAt);
  const [category, setCategory] = useState<OutcomeCategory>('pass');
  const [studentPresent, setStudentPresent] = useState(true);
  const [attendance, setAttendance] = useState<Record<string, boolean>>(Object.fromEntries(panel.map((item) => [item.memberId, true])));
  const [remarks, setRemarks] = useState('');
  const [items, setItems] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const uploaded = useRef<{ file: File; uploadId: string } | null>(null);
  const corrections = category === 'pass_minor_corrections' || category === 'pass_major_corrections';

  const run = async (key: string) => {
    let reportUploadId: string | null = null;
    if (file) {
      // Reuse a finished upload when the same file is retried.
      if (uploaded.current?.file !== file) uploaded.current = { file, uploadId: await uploadDefenseReport(institutionId, attempt.id, file) };
      reportUploadId = uploaded.current.uploadId;
    }
    return recordOutcome(
      institutionId,
      attempt,
      {
        category,
        studentPresent,
        attendance: panel.map((item) => ({ memberId: item.memberId, present: attendance[item.memberId] ?? false })),
        remarks,
        reportUploadId,
        correctionItems: corrections ? items.split('\n') : [],
      },
      key,
    );
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <div>
        <h2 className="text-body font-semibold text-fg">{TEXT.attempt.outcomeTitle}</h2>
        <p className="mt-1 text-caption text-fg-muted">{TEXT.attempt.outcomeText}</p>
      </div>
      <Select
        label={TEXT.attempt.category}
        size="md"
        containerClassName="max-w-md"
        options={OUTCOME_CATEGORIES.map((value) => ({ value, label: TEXT.attempt.categories[value] }))}
        value={category}
        onChange={(e) => setCategory(OUTCOME_CATEGORIES.find((value) => value === e.target.value) ?? 'pass')}
      />
      <Switch label={TEXT.attempt.studentPresent} checked={studentPresent} onChange={setStudentPresent} />
      {panel.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 type-label text-fg">{TEXT.attempt.attendance}</legend>
          {panel.map((item) => (
            <Switch
              key={item.memberId}
              label={`${nameOf(item.memberId)}${item.role === 'chair' ? ` (${TEXT.session.chair})` : ''}`}
              checked={attendance[item.memberId] ?? false}
              onChange={(present) => setAttendance({ ...attendance, [item.memberId]: present })}
            />
          ))}
        </fieldset>
      )}
      <Textarea label={TEXT.attempt.remarks} rows={4} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
      {corrections && <Textarea label={TEXT.attempt.correctionItems} rows={4} value={items} onChange={(e) => setItems(e.target.value)} />}
      <div className="flex flex-col gap-1">
        <label className="type-label text-fg" htmlFor="defense-report">
          {TEXT.attempt.report}
        </label>
        <input
          id="defense-report"
          type="file"
          accept="application/pdf"
          className="type-caption"
          onChange={(e) => {
            const picked = e.target.files?.[0] ?? null;
            if (picked && picked.type !== 'application/pdf') {
              toast.warning(TEXT.attempt.report, TEXT.attempt.reportOnlyPdf);
              e.target.value = '';
              return;
            }
            setFile(picked);
          }}
        />
        <p className="type-caption text-fg-muted">{TEXT.attempt.reportHint}</p>
      </div>
      <div className="flex justify-end">
        <CommandButton
          tone="warning"
          title={TEXT.attempt.recordTitle}
          description={TEXT.attempt.outcomeText}
          success={TEXT.attempt.recorded}
          confirmLabel={TEXT.attempt.record}
          disabled={remarks.trim() === ''}
          run={run}
          onDone={onDone}
        >
          {TEXT.attempt.record}
        </CommandButton>
      </div>
    </Card>
  );
}

function RecordedOutcome({ institutionId, attempt, nameOf }: { institutionId: string; attempt: DefenseAttempt; nameOf: (id: string) => string }) {
  const toast = useToast();
  const outcome = attempt.outcome;
  if (!outcome) return null;

  const openReport = async () => {
    const tab = window.open('', '_blank');
    try {
      const link = await getAttemptReportLink(institutionId, attempt.id);
      if (tab) tab.location.href = link.downloadUrl;
      else window.location.assign(link.downloadUrl);
    } catch (error) {
      tab?.close();
      toast.error(TEXT.attempt.reportFailed, errorText(error));
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-caption text-fg-muted">{TEXT.attempt.outcome}</p>
          <h2 className="mt-1 text-section font-semibold text-fg">{outcome.label}</h2>
          <p className="text-caption text-fg-muted">{formatDateTime(outcome.createdAt)}</p>
        </div>
        {outcome.reportUploadId && (
          <Button variant="secondary" size="sm" leftIcon="download" onClick={() => void openReport()}>
            {TEXT.attempt.openReport}
          </Button>
        )}
      </div>
      <DescriptionList
        items={[
          { label: TEXT.attempt.studentPresent, value: outcome.studentPresent ? TEXT.attempt.yes : TEXT.attempt.no },
          { label: TEXT.attempt.quorum, value: outcome.quorumMet ? TEXT.attempt.yes : TEXT.attempt.no },
          { label: TEXT.attempt.attendance, value: outcome.attendance.map((item) => `${nameOf(item.memberId)}: ${item.present ? TEXT.attempt.present : '—'}`).join(', ') || '—' },
        ]}
      />
      <p className="whitespace-pre-line text-body text-fg">{outcome.remarks}</p>
      {outcome.correctionItems.length > 0 && (
        <ol className="flex list-decimal flex-col gap-1 pl-5">
          {outcome.correctionItems.map((item) => (
            <li key={item} className="text-body text-fg">
              {item}
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

export function GraduateSchoolDefenseAttempt({ attemptId }: { attemptId: string }) {
  const institutionId = useInstitutionId();
  const attempt = useQuery(`defense-attempt:${institutionId}:${attemptId}`, () => getAttempt(institutionId, attemptId), subscribe);
  const academics = useAcademics(institutionId);

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={attempt.data ? TEXT.attempt.number(attempt.data.number) : TEXT.attempt.title}
        breadcrumbs={[
          { label: TEXT.list.title, to: P.defenseSessions },
          ...(attempt.data?.sessionId ? [{ label: TEXT.session.title, to: buildPath(P.defense, { defenseId: attempt.data.sessionId }) }] : []),
          { label: TEXT.attempt.title },
        ]}
        actions={attempt.data ? <Status value={attempt.data.status} /> : undefined}
      />
      {isMissing(attempt.error) ? (
        <NotFound />
      ) : (
        <QueryView query={attempt} loading={<SkeletonDetail />} error={{ title: TEXT.attempt.loadError }}>
          {(data) => (
            <>
              <Card padding="lg" className="flex flex-col gap-3">
                <DescriptionList
                  items={[
                    { label: TEXT.attempt.when, value: data.startsAt && data.endsAt ? when(data.startsAt, data.endsAt) : TEXT.attempt.notScheduled },
                    { label: TEXT.attempt.caseStage, value: stageLabel(data.caseStage) },
                    { label: TEXT.attempt.panel, value: <PanelList members={data.panel} nameOf={academics.nameOf} /> },
                  ]}
                />
                <Link to={buildPath(P.researchCase, { caseId: data.caseId })} className="type-caption text-primary hover:underline">
                  {stageLabel(data.caseStage)}
                </Link>
              </Card>
              {data.outcome ? (
                <RecordedOutcome institutionId={institutionId} attempt={data} nameOf={academics.nameOf} />
              ) : (
                <>
                  <EventButtons institutionId={institutionId} attempt={data} onDone={attempt.refetch} />
                  {data.canRecordOutcome ? (
                    <OutcomeForm institutionId={institutionId} attempt={data} nameOf={academics.nameOf} onDone={attempt.refetch} />
                  ) : (
                    <Panel tone="info" size="sm">
                      {TEXT.attempt.notRecordable}
                    </Panel>
                  )}
                </>
              )}
              {data.history.length > 0 && (
                <Card padding="lg" className="flex flex-col gap-2">
                  <h2 className="text-body font-semibold text-fg">{TEXT.attempt.history}</h2>
                  <ul className="flex flex-col gap-1">
                    {[...data.history].reverse().map((entry) => (
                      <li key={entry.id} className="text-caption text-fg-muted">
                        <span className="text-fg">{humanise(entry.action)}</span> · {formatDateTime(entry.createdAt)}
                        {entry.reason ? ` · ${entry.reason}` : ''}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </>
          )}
        </QueryView>
      )}
    </div>
  );
}
