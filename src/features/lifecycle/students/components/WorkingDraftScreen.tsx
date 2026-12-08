import { useState } from 'react';
import { Link, useBlocker } from 'react-router-dom';
import { ThesisFilePicker } from '@/shared/components/lifecycle';
import { Button, buttonClasses, Card, CardHeader, ConfirmDialog, ConflictDialog, FileRow, Panel, StatusBadge } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { StoredFile } from '@/shared/types/lifecycle';
import { saveDraft, studentNow } from '@/features/lifecycle/students/api/studentApi';
import { COMMON, DRAFT_TEXT } from '@/features/lifecycle/students/content';
import type { CaseScreenProps, StudentCaseDetail, StudentLinks } from '@/features/lifecycle/students/types';
import { CaseFrame } from './CaseFrame';
import { stamp } from './insights';

const TEXT = DRAFT_TEXT;

function DraftEditor({ detail, links }: { detail: StudentCaseDetail; links: StudentLinks }) {
  const { researchCase, submissionBlocker } = detail;
  const user = useCurrentUser();
  const toast = useToast();
  const save = useMutation(saveDraft);
  const { conflict, capture, clear } = useConflict();
  const [pendingFile, setPendingFile] = useState<StoredFile | null>(null);
  const dirty = pendingFile !== null;
  const readOnly = researchCase.status !== 'active';
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);
  const now = studentNow();
  const current = researchCase.workingDraft;

  const persist = async (version: number): Promise<boolean> => {
    try {
      await save.mutate(user, researchCase.id, pendingFile, version);
      setPendingFile(null);
      clear();
      toast.success(TEXT.savedToast);
      return true;
    } catch (caught) {
      if (!capture(caught)) toast.error(COMMON.saveFailed, caught instanceof Error ? caught.message : undefined);
      return false;
    }
  };

  const saveAndLeave = async () => {
    const saved = await persist(researchCase.version);
    if (saved && blocker.state === 'blocked') blocker.proceed();
  };

  const shown = pendingFile ?? current.file;

  return (
    <div className="flex flex-col gap-6">
      <Panel tone="info" title={TEXT.privateTitle} size="sm">
        {TEXT.privateText}
      </Panel>

      <Card padding="lg" className="flex flex-col gap-5">
        <CardHeader
          className="mb-0"
          title={TEXT.current}
          actions={dirty ? <StatusBadge tone="warning" dot>{TEXT.unsaved}</StatusBadge> : current.savedAt ? <StatusBadge tone="success">{TEXT.saved}</StatusBadge> : undefined}
        />
        {shown ? (
          <FileRow name={shown.name} type="PDF" sizeBytes={shown.sizeBytes} updatedAt={shown.uploadedAt} trailing={<StatusBadge tone="neutral">{TEXT.mutable}</StatusBadge>} />
        ) : (
          <p className="type-body text-fg-muted">{TEXT.empty}</p>
        )}
        {readOnly ? (
          <Panel size="sm">{TEXT.closed}</Panel>
        ) : (
          <ThesisFilePicker label={TEXT.replace} hint={TEXT.replaceHint} value={null} onChange={(file) => file && setPendingFile(file)} />
        )}
        <p className="type-caption text-fg-muted">{current.savedAt ? TEXT.lastSaved(stamp(current.savedAt, now).toLowerCase()) : TEXT.neverSaved}</p>
      </Card>

      {!readOnly && (
        <Card padding="lg" className="flex flex-col gap-4">
          <CardHeader className="mb-0" title={TEXT.readyTitle} description={TEXT.readyText} />
          {submissionBlocker && (
            <Panel tone="warning" size="sm">
              {submissionBlocker}
            </Panel>
          )}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Button variant="secondary" onClick={() => void persist(researchCase.version)} loading={save.pending} disabled={!dirty}>
              {TEXT.save}
            </Button>
            {submissionBlocker ? (
              <Button disabled>{TEXT.startSubmission}</Button>
            ) : (
              <Link to={links.newSubmission(researchCase.id)} className={buttonClasses({})}>
                {TEXT.startSubmission}
              </Link>
            )}
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={blocker.state === 'blocked' && conflict === null}
        onClose={() => blocker.reset?.()}
        tone="warning"
        title={TEXT.leave.title}
        description={TEXT.leave.description}
        actionsAlign="start"
        actions={
          <>
            <Button variant="secondary" onClick={() => blocker.reset?.()} disabled={save.pending}>
              {TEXT.leave.keep}
            </Button>
            <Button
              variant="danger"
              disabled={save.pending}
              onClick={() => {
                setPendingFile(null);
                blocker.proceed?.();
              }}
            >
              {TEXT.leave.discard}
            </Button>
            <Button onClick={() => void saveAndLeave()} loading={save.pending}>
              {TEXT.leave.save}
            </Button>
          </>
        }
      />
      <ConflictDialog
        text={COMMON.conflict}
        conflict={conflict}
        onReview={() => {
          clear();
          blocker.reset?.();
        }}
        onRetry={() => void persist(researchCase.version)}
        retrying={save.pending}
      />
    </div>
  );
}

/** Private mutable working draft (Figma S05) with unsaved-changes protection (Figma M03). */
export function WorkingDraftScreen({ caseId, links }: CaseScreenProps) {
  return (
    <CaseFrame caseId={caseId} links={links} tab="draft" description={() => TEXT.description}>
      {(detail) => <DraftEditor detail={detail} links={links} />}
    </CaseFrame>
  );
}
