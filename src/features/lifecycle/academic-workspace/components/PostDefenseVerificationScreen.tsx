import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { humanise } from '@/shared/components/lifecycle';
import { Button, buttonClasses, Card, ConfirmDialog, EmptyState, PageHeader, Panel, QueryView, SkeletonDetail, SkeletonList, StatusBadge, Textarea } from '@/shared/components/ui';
import { ApiError } from '@/shared/api';
import { useQuery } from '@/shared/hooks/useQuery';
import { useToast } from '@/shared/hooks/useToast';
import { dataChanges } from '@/shared/utils/emitter';
import { formatDate, formatDateTime } from '@/shared/utils/format';
import {
  getPostDefenseVerification,
  getVerificationFile,
  listMyPostDefenseVerifications,
  requestPostDefenseChanges,
  verifyPostDefense,
  type VerificationDetail,
} from '../api/postDefenseApi';

const P = PATHS.academic;

const TEXT = {
  title: 'Post-defense verification',
  description: 'Corrected final theses your students submitted after the defense. Check them against the panel’s correction items.',
  empty: 'Nothing to verify',
  emptyText: 'A corrected thesis appears here when one of your students submits it after the defense.',
  loadError: 'Post-defense verification could not be loaded',
  open: 'Open',
  submitted: (date: string) => `Assigned ${date}`,
  items: 'Panel correction items',
  noItems: 'The panel did not list separate items.',
  version: (n: number, date: string) => `Version ${n} · submitted ${date}`,
  openFile: 'Open thesis',
  openFailed: 'The thesis could not be opened',
  note: 'Note (optional)',
  reason: 'What still needs to change',
  reasonHint: 'The student sees this.',
  verify: 'Verify corrections',
  verifyTitle: 'Verify these corrections?',
  verifyText: 'Confirms that this exact version addresses the panel’s corrections. When every required supervisor has verified, Graduate School can clear the corrections.',
  verified: 'Corrections verified',
  request: 'Request further changes',
  requestTitle: 'Return the thesis to the student?',
  requestText: 'The student must submit a new corrected version. This version stays in the history.',
  requested: 'Further changes requested',
  failed: 'The decision could not be recorded',
  conflict: 'This verification changed while you were working. Reload and try again.',
  decided: 'This verification is complete.',
} as const;

const sentence = (value: string) => {
  const text = humanise(value);
  return text.charAt(0).toUpperCase() + text.slice(1);
};
const tone = (status: string) => (status.includes('verified') ? 'success' : status.includes('change') ? 'warning' : 'info');

export function PostDefenseVerificationsScreen() {
  const list = useQuery('post-defense-verifications', listMyPostDefenseVerifications, dataChanges.subscribe);
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} breadcrumbs={[{ label: 'Reviews', to: P.reviews }, { label: TEXT.title }]} />
      <QueryView
        query={list}
        loading={<SkeletonList rows={3} />}
        error={{ title: TEXT.loadError }}
        isEmpty={(items) => items.length === 0}
        empty={<EmptyState icon="reviews" title={TEXT.empty} description={TEXT.emptyText} />}
      >
        {(items) => (
          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li key={item.id}>
                <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(12rem,1fr)_auto_minmax(8rem,auto)_6rem] md:items-center">
                  <h2 className="text-body font-semibold text-fg">{item.studentName}</h2>
                  <StatusBadge tone={tone(item.status)}>{sentence(item.status)}</StatusBadge>
                  <p className="text-caption text-fg-muted">{TEXT.submitted(formatDate(item.createdAt))}</p>
                  <Link to={buildPath(P.postDefenseVerification, { assignmentId: item.id })} className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}>
                    {TEXT.open}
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

function Decision({ item, onDone }: { item: VerificationDetail; onDone: () => void }) {
  const toast = useToast();
  const [note, setNote] = useState('');
  const [reason, setReason] = useState('');
  const [open, setOpen] = useState<'verify' | 'request' | null>(null);
  const [pending, setPending] = useState(false);
  const keys = useRef<{ fingerprint: string; key: string } | null>(null);
  const keyFor = (fingerprint: string) => {
    if (keys.current?.fingerprint !== fingerprint) keys.current = { fingerprint, key: crypto.randomUUID() };
    return keys.current.key;
  };

  const decide = async () => {
    if (!open) return;
    setPending(true);
    try {
      if (open === 'verify') await verifyPostDefense(item, note, keyFor(`verify:${item.revision}:${note}`));
      else await requestPostDefenseChanges(item, reason, keyFor(`request:${item.revision}:${reason}`));
      keys.current = null;
      toast.success(open === 'verify' ? TEXT.verified : TEXT.requested);
      setOpen(null);
      onDone();
    } catch (error) {
      toast.error(TEXT.failed, error instanceof ApiError && error.status === 409 ? TEXT.conflict : error instanceof Error ? error.message : undefined);
    } finally {
      setPending(false);
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <Textarea label={TEXT.note} rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
      <Textarea label={TEXT.reason} hint={TEXT.reasonHint} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="secondary" disabled={reason.trim() === ''} onClick={() => setOpen('request')}>
          {TEXT.request}
        </Button>
        <Button onClick={() => setOpen('verify')}>{TEXT.verify}</Button>
      </div>
      <ConfirmDialog
        open={open !== null}
        title={open === 'request' ? TEXT.requestTitle : TEXT.verifyTitle}
        description={open === 'request' ? TEXT.requestText : TEXT.verifyText}
        tone={open === 'request' ? 'warning' : 'info'}
        confirmLabel={open === 'request' ? TEXT.request : TEXT.verify}
        pending={pending}
        onConfirm={() => void decide()}
        onClose={() => setOpen(null)}
      />
    </Card>
  );
}

function Body({ item, onDone }: { item: VerificationDetail; onDone: () => void }) {
  const toast = useToast();
  const submission = item.cycle.submissions.find((entry) => entry.id === item.submissionId);
  const pending =
    item.availableActions.some((action) => action.includes('verify') || action.includes('request')) ||
    (item.availableActions.length === 0 && (item.status.includes('pending') || item.status.includes('await')));

  const openFile = async () => {
    const tab = window.open('', '_blank');
    try {
      const link = await getVerificationFile(item.cycleId, item.submissionId);
      if (tab) tab.location.href = link.downloadUrl;
      else window.location.assign(link.downloadUrl);
    } catch (error) {
      tab?.close();
      toast.error(TEXT.openFailed, error instanceof Error ? error.message : undefined);
    }
  };

  return (
    <>
      <Card padding="lg" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-body text-fg">{submission ? TEXT.version(submission.versionNumber, formatDateTime(submission.submittedAt)) : item.versionId}</p>
          <Button variant="secondary" size="sm" leftIcon="download" onClick={() => void openFile()}>
            {TEXT.openFile}
          </Button>
        </div>
        <div className="flex flex-col gap-2">
          <h2 className="text-body font-semibold text-fg">{TEXT.items}</h2>
          {item.cycle.items.length === 0 ? (
            <p className="text-caption text-fg-muted">{TEXT.noItems}</p>
          ) : (
            <ol className="flex list-decimal flex-col gap-1 pl-5">
              {[...item.cycle.items]
                .sort((a, b) => a.position - b.position)
                .map((entry) => (
                  <li key={entry.id} className="text-body text-fg">
                    {entry.instruction}
                  </li>
                ))}
            </ol>
          )}
        </div>
      </Card>
      {pending ? (
        <Decision item={item} onDone={onDone} />
      ) : (
        <Panel tone="info" size="sm">
          {TEXT.decided}
        </Panel>
      )}
    </>
  );
}

export function PostDefenseVerificationScreen({ assignmentId }: { assignmentId: string }) {
  const item = useQuery(`post-defense-verification:${assignmentId}`, () => getPostDefenseVerification(assignmentId), dataChanges.subscribe);
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={item.data?.cycle.studentName ?? TEXT.title}
        description={item.data?.cycle.title}
        breadcrumbs={[{ label: TEXT.title, to: P.postDefenseVerifications }, { label: item.data?.cycle.studentName ?? TEXT.title }]}
        actions={item.data ? <StatusBadge tone={tone(item.data.status)}>{sentence(item.data.status)}</StatusBadge> : undefined}
      />
      <QueryView query={item} loading={<SkeletonDetail />} error={{ title: TEXT.loadError }}>
        {(data) => <Body item={data} onDone={item.refetch} />}
      </QueryView>
    </div>
  );
}
