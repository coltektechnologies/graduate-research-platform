import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { humanise } from '@/shared/components/lifecycle';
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
  Textarea,
} from '@/shared/components/ui';
import { useQuery } from '@/shared/hooks/useQuery';
import { useToast } from '@/shared/hooks/useToast';
import { dataChanges } from '@/shared/utils/emitter';
import { formatDate, formatDateTime } from '@/shared/utils/format';
import {
  clearPostDefenseCycle,
  getPostDefenseCycle,
  getPostDefenseFile,
  listPostDefenseCycles,
  routePostDefenseVerification,
  type PostDefenseCycle,
  type PostDefenseListItem,
} from '../api/postDefenseApi';
import { POST_DEFENSE_TEXT, postDefenseTone } from '../content/postDefense';
import { useInstitutionId } from '../hooks/useStudents';
import { errorText, isMissing } from './examinationHelpers';
import { CommandButton, NotFound } from './ExaminationShared';

const TEXT = POST_DEFENSE_TEXT;
const P = PATHS.graduateSchool;
const subscribe = dataChanges.subscribe;

const can = (cycle: PostDefenseCycle, action: string) => cycle.availableActions.some((item) => item.includes(action));
const sentence = (value: string) => {
  const text = humanise(value);
  return text.charAt(0).toUpperCase() + text.slice(1);
};

function Status({ value }: { value: string }) {
  return <StatusBadge tone={postDefenseTone(value)}>{sentence(value)}</StatusBadge>;
}

function CycleRow({ item }: { item: PostDefenseListItem }) {
  return (
    <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(12rem,1.2fr)_minmax(12rem,1.5fr)_auto_minmax(9rem,1fr)_6rem] md:items-center">
      <div className="min-w-0">
        <h3 className="text-body font-semibold text-fg">{item.studentName}</h3>
        <p className="text-caption text-fg-muted">{formatDate(item.createdAt)}</p>
      </div>
      <p className="text-caption text-fg">{item.title}</p>
      <Status value={item.status} />
      <p className="text-caption text-fg-muted" title={item.blockedReasons.map(humanise).join(', ') || undefined}>
        {TEXT.queue.owner(humanise(item.actionOwner))}
      </p>
      <Link to={buildPath(P.postDefenseCorrection, { cycleId: item.id })} className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}>
        {TEXT.queue.open}
      </Link>
    </Card>
  );
}

export function GraduateSchoolPostDefenseQueue() {
  const institutionId = useInstitutionId();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const cycles = useQuery(`post-defense:${institutionId}:${q.trim()}`, () => listPostDefenseCycles(institutionId, { q }), subscribe);
  const statuses = [...new Set((cycles.data ?? []).map((item) => item.status))].sort();

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.queue.title}
        description={TEXT.queue.description}
        actions={
          <Link to={P.defenses} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
            {TEXT.queue.defenses}
          </Link>
        }
      />
      <div className="grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Input aria-label={TEXT.queue.search} placeholder={TEXT.queue.search} leftIcon="search" size="md" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select
          aria-label={TEXT.queue.status}
          size="md"
          options={[{ value: '', label: TEXT.queue.all }, ...statuses.map((value) => ({ value, label: sentence(value) }))]}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        />
      </div>
      <QueryView
        query={cycles}
        loading={<SkeletonList rows={4} />}
        error={{ title: TEXT.queue.loadError }}
        isEmpty={(list) => list.filter((item) => !status || item.status === status).length === 0}
        empty={
          <EmptyState
            icon="reviews"
            title={TEXT.queue.empty}
            description={TEXT.queue.emptyText}
            filtered={q !== '' || status !== ''}
            onClearFilters={() => {
              setQ('');
              setStatus('');
            }}
          />
        }
      >
        {(list) => (
          <ul className="flex flex-col gap-3">
            {list
              .filter((item) => !status || item.status === status)
              .map((item) => (
                <li key={item.id}>
                  <CycleRow item={item} />
                </li>
              ))}
          </ul>
        )}
      </QueryView>
    </div>
  );
}

/** Older links point at a case: open its single correction workspace, or list them. */
export function GraduateSchoolPostDefenseCorrectionClearance({ caseId }: { caseId: string }) {
  const institutionId = useInstitutionId();
  const cycles = useQuery(`post-defense:${institutionId}:case:${caseId}`, () => listPostDefenseCycles(institutionId, { caseId }));
  const only = cycles.data?.length === 1 ? cycles.data[0] : undefined;
  if (only) return <Navigate replace to={buildPath(P.postDefenseCorrection, { cycleId: only.id })} />;

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.queue.title} breadcrumbs={[{ label: TEXT.queue.title, to: P.postDefenseCorrections }, { label: TEXT.cycle.case }]} />
      <QueryView
        query={cycles}
        loading={<SkeletonList rows={2} />}
        error={{ title: TEXT.queue.loadError }}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="reviews" title={TEXT.queue.empty} description={TEXT.queue.emptyText} />}
      >
        {(list) => (
          <>
            <p className="text-caption text-fg-muted">{TEXT.queue.several}</p>
            <ul className="flex flex-col gap-3">
              {list.map((item) => (
                <li key={item.id}>
                  <CycleRow item={item} />
                </li>
              ))}
            </ul>
          </>
        )}
      </QueryView>
    </div>
  );
}

function CycleBody({ institutionId, cycle, onDone }: { institutionId: string; cycle: PostDefenseCycle; onDone: () => void }) {
  const toast = useToast();
  const [reason, setReason] = useState('');
  const canRoute = can(cycle, 'route');
  const canClear = can(cycle, 'clear');

  const open = async (submissionId: string) => {
    const tab = window.open('', '_blank');
    try {
      const file = await getPostDefenseFile(institutionId, cycle.id, submissionId);
      if (tab) tab.location.href = file.downloadUrl;
      else window.location.assign(file.downloadUrl);
    } catch (error) {
      tab?.close();
      toast.error(TEXT.cycle.openFailed, errorText(error));
    }
  };

  return (
    <>
      <Card padding="lg" className="flex flex-col gap-4">
        <DescriptionList
          items={[
            { label: TEXT.cycle.owner, value: humanise(cycle.actionOwner) },
            { label: TEXT.cycle.mode, value: cycle.verificationMode ? humanise(cycle.verificationMode) : '—' },
            { label: TEXT.cycle.clearance, value: cycle.clearance ? TEXT.cycle.clearedOn(formatDateTime(cycle.clearance.createdAt)) : TEXT.cycle.notCleared },
            ...(cycle.blockedReasons.length ? [{ label: TEXT.cycle.blocked, value: cycle.blockedReasons.map(humanise).join(', ') }] : []),
          ]}
        />
        <Link to={buildPath(P.researchCase, { caseId: cycle.caseId })} className="type-caption text-primary hover:underline">
          {TEXT.cycle.case}
        </Link>
      </Card>

      <Card padding="lg" className="flex flex-col gap-3">
        <h2 className="text-body font-semibold text-fg">{TEXT.cycle.items}</h2>
        {cycle.items.length === 0 ? (
          <p className="text-caption text-fg-muted">{TEXT.cycle.noItems}</p>
        ) : (
          <ol className="flex list-decimal flex-col gap-1 pl-5">
            {[...cycle.items]
              .sort((a, b) => a.position - b.position)
              .map((item) => (
                <li key={item.id} className="text-body text-fg">
                  {item.instruction}
                </li>
              ))}
          </ol>
        )}
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card padding="lg" className="flex flex-col gap-3">
          <h2 className="text-body font-semibold text-fg">{TEXT.cycle.submissions}</h2>
          {cycle.submissions.length === 0 ? (
            <p className="text-caption text-fg-muted">{TEXT.cycle.noSubmissions}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {[...cycle.submissions].reverse().map((submission) => (
                <li key={submission.id} className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-body text-fg">{TEXT.cycle.version(submission.versionNumber, formatDateTime(submission.submittedAt))}</p>
                    <p className="truncate text-caption text-fg-muted">{submission.filename}</p>
                  </div>
                  <Button variant="secondary" size="sm" leftIcon="download" onClick={() => void open(submission.id)}>
                    {TEXT.cycle.open}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card padding="lg" className="flex flex-col gap-3">
          <h2 className="text-body font-semibold text-fg">{TEXT.cycle.verifications}</h2>
          {cycle.verifications.length === 0 ? (
            <p className="text-caption text-fg-muted">{TEXT.cycle.noVerifications}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {cycle.verifications.map((item) => {
                const version = cycle.submissions.find((submission) => submission.id === item.submissionId);
                return (
                  <li key={item.id} className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Status value={item.status} />
                      {version && <span className="text-caption text-fg-muted">{TEXT.cycle.version(version.versionNumber, formatDate(version.submittedAt))}</span>}
                    </div>
                    {item.reason && <p className="text-caption text-fg">{item.reason}</p>}
                    {item.decidedAt && <p className="text-caption text-fg-muted">{formatDateTime(item.decidedAt)}</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      {canRoute || canClear ? (
        <div className="flex flex-wrap justify-end gap-3">
          {canRoute && (
            <CommandButton
              variant="secondary"
              tone="warning"
              title={TEXT.cycle.routeTitle}
              description={TEXT.cycle.routeText}
              success={TEXT.cycle.routed}
              disabled={reason.trim() === ''}
              run={(key) => routePostDefenseVerification(institutionId, cycle, reason, key)}
              body={<Textarea label={TEXT.cycle.reason} hint={TEXT.cycle.reasonHint} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />}
              onDone={onDone}
            >
              {TEXT.cycle.route}
            </CommandButton>
          )}
          {canClear && (
            <CommandButton title={TEXT.cycle.clearTitle} description={TEXT.cycle.clearText} success={TEXT.cycle.cleared} run={(key) => clearPostDefenseCycle(institutionId, cycle, key)} onDone={onDone}>
              {TEXT.cycle.clear}
            </CommandButton>
          )}
        </div>
      ) : (
        !cycle.clearance && (
          <Panel tone="info" size="sm">
            {TEXT.cycle.readOnly}
          </Panel>
        )
      )}

      {cycle.history.length > 0 && (
        <Card padding="lg" className="flex flex-col gap-2">
          <h2 className="text-body font-semibold text-fg">{TEXT.cycle.history}</h2>
          <ul className="flex flex-col gap-1">
            {[...cycle.history].reverse().map((entry) => (
              <li key={entry.id} className="text-caption text-fg-muted">
                <span className="text-fg">{sentence(entry.action)}</span> · {formatDateTime(entry.createdAt)}
                {entry.reason ? ` · ${entry.reason}` : ''}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

export function GraduateSchoolPostDefenseCycle({ cycleId }: { cycleId: string }) {
  const institutionId = useInstitutionId();
  const cycle = useQuery(`post-defense-cycle:${institutionId}:${cycleId}`, () => getPostDefenseCycle(institutionId, cycleId), subscribe);

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={cycle.data?.studentName ?? TEXT.cycle.title}
        description={cycle.data?.title}
        breadcrumbs={[{ label: TEXT.queue.title, to: P.postDefenseCorrections }, { label: cycle.data?.studentName ?? TEXT.cycle.title }]}
        actions={cycle.data ? <Status value={cycle.data.status} /> : undefined}
      />
      {isMissing(cycle.error) ? (
        <NotFound />
      ) : (
        <QueryView query={cycle} loading={<SkeletonDetail />} error={{ title: TEXT.cycle.loadError }}>
          {(data) => <CycleBody institutionId={institutionId} cycle={data} onDone={cycle.refetch} />}
        </QueryView>
      )}
    </div>
  );
}
