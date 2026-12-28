import { useRef, useState, type FormEvent } from 'react';
import { TitleStatusBadge } from '@/shared/components/lifecycle';
import { Button, Card, CardHeader, ConfirmDialog, ConflictDialog, Dialog, Input, Panel, Textarea } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { ResearchCase } from '@/shared/types/lifecycle';
import { formatDate } from '@/shared/utils/format';
import { approvedTitle, latestTitle } from '@/shared/utils/lifecycle';
import { proposeTitle, withdrawTitleAmendment } from '@/features/lifecycle/students/api/studentApi';
import { COMMON, TITLE_TEXT } from '@/features/lifecycle/students/content';
import type { CaseScreenProps } from '@/features/lifecycle/students/types';
import { CaseFrame } from './CaseFrame';

const TEXT = TITLE_TEXT;
const MIN_TITLE = 10;

interface TitleDialogProps {
  open: boolean;
  onClose: () => void;
  researchCase: ResearchCase;
  amendment: boolean;
}

function TitleDialog({ open, onClose, researchCase, amendment }: TitleDialogProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const submit = useMutation(proposeTitle);
  const { conflict, capture, clear } = useConflict();
  const latest = latestTitle(researchCase);
  const [title, setTitle] = useState(latest?.status === 'changes_requested' ? latest.title : '');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<{ title?: string; note?: string }>({});
  const retry = useRef<{ fingerprint: string; key: string } | null>(null);
  const D = TEXT.dialog;

  const send = async (version: number) => {
    const fingerprint = `${researchCase.id}:${title.trim()}:${note.trim()}:${amendment}`;
    if (retry.current?.fingerprint !== fingerprint) {
      retry.current = { fingerprint, key: crypto.randomUUID() };
    }
    try {
      await submit.mutate(user, researchCase.id, { title: title.trim(), note: note.trim() }, version, retry.current.key);
      retry.current = null;
      toast.success(TEXT.submitted);
      clear();
      onClose();
    } catch (caught) {
      if (!capture(caught)) toast.error(COMMON.saveFailed, caught instanceof Error ? caught.message : undefined);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next = {
      title: title.trim().length < MIN_TITLE ? D.titleRequired : undefined,
      note: amendment && !note.trim() ? D.reasonRequired : undefined,
    };
    setErrors(next);
    if (next.title || next.note) return;
    void send(researchCase.version);
  };

  return (
    <>
      <Dialog
        open={open && conflict === null}
        onClose={onClose}
        title={amendment ? D.amendTitle : D.proposeTitle}
        description={amendment ? D.amendDescription : D.proposeDescription}
        footer={
          <>
            <Button variant="secondary" onClick={onClose} disabled={submit.pending}>
              {D.cancel}
            </Button>
            <Button type="submit" form="title-form" loading={submit.pending}>
              {D.submit}
            </Button>
          </>
        }
      >
        <form id="title-form" noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <Input label={D.titleLabel} required value={title} onChange={(event) => setTitle(event.target.value)} error={errors.title} />
          <Textarea
            label={amendment ? D.reasonLabel : D.noteLabel}
            required={amendment}
            rows={3}
            placeholder={amendment ? D.reasonPlaceholder : D.notePlaceholder}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            error={errors.note}
          />
        </form>
      </Dialog>
      <ConflictDialog text={COMMON.conflict} conflict={conflict} onReview={clear} onRetry={() => void send(researchCase.version)} retrying={submit.pending} />
    </>
  );
}

/** Withdraw a pending title amendment; the current approved title stays official. */
function WithdrawAmendment({ caseId }: { caseId: string }) {
  const user = useCurrentUser();
  const toast = useToast();
  const withdraw = useMutation(withdrawTitleAmendment);
  const [open, setOpen] = useState(false);
  const key = useRef<string | null>(null);
  const W = TEXT.withdraw;

  const confirm = async () => {
    key.current ??= crypto.randomUUID();
    try {
      await withdraw.mutate(user, caseId, key.current);
      key.current = null;
      toast.success(W.done);
      setOpen(false);
    } catch (caught) {
      toast.error(COMMON.saveFailed, caught instanceof Error ? caught.message : undefined);
    }
  };

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {W.button}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => void confirm()}
        pending={withdraw.pending}
        title={W.title}
        description={W.text}
        tone="warning"
        icon="warning"
        confirmLabel={W.confirm}
      />
    </>
  );
}

/** Title proposal, approval state and preserved history (Figma S04). */
export function CaseTitleScreen({ caseId, links }: CaseScreenProps) {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <CaseFrame caseId={caseId} links={links} tab="title" description={() => TEXT.description}>
      {({ researchCase }) => {
        const approved = approvedTitle(researchCase);
        const latest = latestTitle(researchCase);
        const pending = latest?.status === 'submitted' || latest?.status === 'amendment_requested';
        const canPropose = researchCase.status === 'active' && !pending;
        const history = [...researchCase.titles].reverse();
        const primary = researchCase.supervisors.find((item) => item.role === 'primary');
        const actionLabel = approved ? TEXT.requestAmendment : latest?.status === 'changes_requested' ? TEXT.revise : TEXT.propose;

        return (
          <div className="flex flex-col gap-6">
            <Card padding="lg" className="flex animate-rise flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <p className="type-label text-fg-muted uppercase">{approved ? TEXT.current : TEXT.proposed}</p>
                {(approved ?? latest) && <TitleStatusBadge status={(approved ?? latest)!.status} />}
              </div>
              <h2 className="type-section text-fg">{(approved ?? latest)?.title ?? TEXT.noHistory}</h2>
              {approved?.decidedAt && <p className="type-body text-fg-muted">{TEXT.approvedMeta(formatDate(approved.decidedAt), approved.decidedBy ?? primary?.name ?? '')}</p>}
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <p className="type-caption text-fg-muted">{pending ? TEXT.pendingNote : TEXT.usage}</p>
                {canPropose && (
                  <Button variant={approved ? 'secondary' : 'primary'} onClick={() => setDialogOpen(true)}>
                    {actionLabel}
                  </Button>
                )}
                {researchCase.status === 'active' && latest?.status === 'amendment_requested' && <WithdrawAmendment caseId={researchCase.id} />}
              </div>
            </Card>

            <Card padding="lg">
              <CardHeader title={TEXT.history} />
              {history.length === 0 ? (
                <p className="type-body text-fg-muted">{TEXT.noHistory}</p>
              ) : (
                <ol className="flex flex-col divide-y divide-border">
                  {history.map((entry) => (
                    <li key={entry.id} className="grid grid-cols-1 gap-2 py-3 first:pt-0 last:pb-0 md:grid-cols-[8rem_12rem_minmax(0,1fr)] md:gap-4">
                      <span className="type-label text-fg-muted">{formatDate(entry.decidedAt ?? entry.at)}</span>
                      <span>
                        <TitleStatusBadge status={entry.status} size="sm" />
                      </span>
                      <div className="flex flex-col gap-1">
                        <span className="type-body text-fg">{entry.title}</span>
                        {entry.note && <span className="type-caption text-fg-muted">{entry.note}</span>}
                        {entry.comment && <span className="type-caption text-warning">{`${TEXT.supervisorComment}: ${entry.comment}`}</span>}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </Card>

            <Panel tone="info" size="sm">
              {TEXT.note}
            </Panel>

            {dialogOpen && <TitleDialog open={dialogOpen} onClose={() => setDialogOpen(false)} researchCase={researchCase} amendment={Boolean(approved)} />}
          </div>
        );
      }}
    </CaseFrame>
  );
}
