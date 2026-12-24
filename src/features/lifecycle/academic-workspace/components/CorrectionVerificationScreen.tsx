import { useState } from 'react';
import { CORRECTION_ROUTE_LABELS, CorrectionStatusBadge, useFileDownload } from '@/shared/components/lifecycle';
import { Button, Card, CardHeader, ConfirmDialog, ConflictDialog, PageHeader, Panel, QueryView, SkeletonDetail, StatusBadge, Textarea } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { ThesisVersion } from '@/shared/types/lifecycle';
import { formatDate, formatFileSize } from '@/shared/utils/format';
import { attentionForDue, versionLabel } from '@/shared/utils/lifecycle';
import { academicNow, submitVerification } from '@/features/lifecycle/academic-workspace/api/academicApi';
import { COMMON, CORRECTION_TEXT } from '@/features/lifecycle/academic-workspace/content';
import { useCorrection } from '@/features/lifecycle/academic-workspace/hooks';
import type { CorrectionContext, LinksProps } from '@/features/lifecycle/academic-workspace/types';
import { DueBadge } from './work';

const TEXT = CORRECTION_TEXT;
type Outcome = 'clear' | 'return';

function VersionRow({ title, version }: { title: string; version: ThesisVersion | null }) {
  const download = useFileDownload();
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex flex-col">
        <span className="type-body text-fg-muted">{title}</span>
        <span className="type-body text-fg">{version ? `${versionLabel(version)} · ${formatFileSize(version.file.sizeBytes)}` : '—'}</span>
      </div>
      {version && (
        <Button variant="secondary" size="sm" leftIcon="download" onClick={() => download(version.file)}>
          {TEXT.open(`v${version.number}`)}
        </Button>
      )}
    </div>
  );
}

function Verification({ context, links }: { context: CorrectionContext } & LinksProps) {
  const { cycle, researchCase, sourceVersion, correctedVersion, canVerify } = context;
  const user = useCurrentUser();
  const toast = useToast();
  const verify = useMutation(submitVerification);
  const { conflict, capture, clear } = useConflict();
  const [verified, setVerified] = useState<Record<string, boolean>>(() => Object.fromEntries(cycle.requirements.map((item) => [item.id, item.verified])));
  const [note, setNote] = useState('');
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState<Outcome | null>(null);
  const [lastOutcome, setLastOutcome] = useState<Outcome>('clear');
  const from = sourceVersion ? versionLabel(sourceVersion) : '—';
  const to = correctedVersion ? `v${correctedVersion.number}` : '—';
  const attention = cycle.status === 'cleared' ? 'normal' : attentionForDue(cycle.dueAt, academicNow());

  const send = async (outcome: Outcome, expectedVersion: number) => {
    setLastOutcome(outcome);
    try {
      await verify.mutate(user, cycle.id, { verified, outcome, note }, expectedVersion);
      toast.success(outcome === 'clear' ? TEXT.cleared : TEXT.returned);
      setConfirming(null);
      clear();
    } catch (caught) {
      setConfirming(null);
      if (!capture(caught)) toast.error(COMMON.failed, caught instanceof Error ? caught.message : undefined);
    }
  };

  const request = (outcome: Outcome) => {
    if (outcome === 'clear' && cycle.requirements.some((item) => !verified[item.id])) {
      setError(TEXT.verifyRequired);
      return;
    }
    if (outcome === 'return' && !note.trim()) {
      setError(TEXT.noteRequired);
      return;
    }
    setError(undefined);
    setConfirming(outcome);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumbs={[
          { label: COMMON.reviews, to: links.reviews },
          { label: researchCase.studentName, to: links.case(researchCase.studentId, researchCase.id) },
          { label: TEXT.crumb(cycle.number) },
        ]}
        title={TEXT.title}
        description={TEXT.description}
        actions={cycle.status === 'submitted' ? <DueBadge attention={attention} dueAt={cycle.dueAt} kind="correction" /> : <CorrectionStatusBadge status={cycle.status} />}
      />
      <Panel tone="warning" title={TEXT.heading(cycle.number, from, to)}>
        <span className="text-fg">{TEXT.meta(formatDate(cycle.requestedAt), correctedVersion ? formatDate(correctedVersion.submittedAt) : null, CORRECTION_ROUTE_LABELS[cycle.route])}</span>
      </Panel>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card padding="lg">
          <CardHeader title={TEXT.required} />
          <ul className="flex flex-col gap-4">
            {cycle.requirements.map((item) => {
              const confirmed = verified[item.id] ?? false;
              return (
                <li key={item.id} className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="type-body text-fg">{item.label}</span>
                    <span className="type-caption text-fg-muted">{item.addressed ? TEXT.studentLinked : TEXT.notAddressed}</span>
                  </div>
                  {canVerify ? (
                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 type-label">
                      <input
                        type="checkbox"
                        className="size-4 accent-[var(--color-success)]"
                        checked={confirmed}
                        onChange={(event) => setVerified((current) => ({ ...current, [item.id]: event.target.checked }))}
                      />
                      {confirmed ? <StatusBadge tone="success" size="sm">{TEXT.verified}</StatusBadge> : <StatusBadge tone="warning" size="sm">{TEXT.reviewNeeded}</StatusBadge>}
                    </label>
                  ) : (
                    <StatusBadge tone={item.verified ? 'success' : item.addressed ? 'info' : 'warning'} size="sm">
                      {item.verified ? TEXT.verified : item.addressed ? TEXT.addressed : TEXT.notAddressed}
                    </StatusBadge>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
        <Card padding="lg" className="flex flex-col gap-4">
          <CardHeader className="mb-0" title={TEXT.comparison} />
          <VersionRow title={TEXT.original} version={sourceVersion} />
          <VersionRow title={TEXT.corrected} version={correctedVersion} />
          {cycle.response && <p className="type-caption text-fg-muted">{TEXT.studentResponse(cycle.response)}</p>}
        </Card>
      </div>

      {canVerify ? (
        <Card padding="lg" className="flex flex-col gap-4">
          <CardHeader className="mb-0" title={TEXT.outcome} description={TEXT.outcomeText} />
          <Textarea label={TEXT.noteLabel} rows={3} placeholder={TEXT.notePlaceholder} value={note} onChange={(event) => setNote(event.target.value)} />
          {error && (
            <p role="alert" className="type-label text-danger">
              {error}
            </p>
          )}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => request('return')} disabled={verify.pending}>
              {TEXT.returnAgain}
            </Button>
            <Button onClick={() => request('clear')} disabled={verify.pending}>
              {TEXT.clear}
            </Button>
          </div>
        </Card>
      ) : cycle.status === 'submitted' ? (
        <Panel size="sm">{TEXT.notVerifier}</Panel>
      ) : (
        <Panel tone={cycle.status === 'cleared' ? 'success' : 'info'} title={TEXT.statusTitle[cycle.status]}>
          {TEXT.statusText[cycle.status]}
        </Panel>
      )}

      <ConfirmDialog
        open={confirming !== null}
        onClose={() => setConfirming(null)}
        onConfirm={() => confirming && void send(confirming, cycle.version)}
        tone={confirming === 'clear' ? 'success' : 'warning'}
        title={confirming === 'clear' ? TEXT.confirmClear.title : TEXT.confirmReturn.title}
        description={confirming === 'clear' ? TEXT.confirmClear.description : TEXT.confirmReturn.description}
        summary={`${researchCase.id} · ${TEXT.heading(cycle.number, from, to)}`}
        confirmLabel={confirming === 'clear' ? TEXT.clear : TEXT.returnAgain}
        confirmVariant={confirming === 'clear' ? 'primary' : 'danger'}
        pending={verify.pending}
      />
      <ConflictDialog text={COMMON.conflict} conflict={conflict} onReview={clear} onRetry={() => void send(lastOutcome, cycle.version)} retrying={verify.pending} />
    </div>
  );
}

export interface CorrectionVerificationScreenProps extends LinksProps {
  cycleId: string;
}

/** Verify corrected work against the active cycle, or return it (Figma AI07). */
export function CorrectionVerificationScreen({ cycleId, links }: CorrectionVerificationScreenProps) {
  const query = useCorrection(cycleId);
  return (
    <QueryView query={query} loading={<SkeletonDetail />}>
      {(context) => <Verification key={context.cycle.id} context={context} links={links} />}
    </QueryView>
  );
}
