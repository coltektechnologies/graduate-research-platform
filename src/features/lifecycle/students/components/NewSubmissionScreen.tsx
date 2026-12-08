import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ThesisFilePicker } from '@/shared/components/lifecycle';
import { Button, buttonClasses, Card, CardHeader, ChoiceCard, ConfirmDialog, ConflictDialog, DescriptionList, Panel, StatusBadge } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { StoredFile, SubmissionKind } from '@/shared/types/lifecycle';
import { cn } from '@/shared/utils/cn';
import { approvedTitle, submissionKindLabel, versionLabel } from '@/shared/utils/lifecycle';
import { submitFormalThesis } from '@/features/lifecycle/students/api/studentApi';
import { COMMON, SUBMISSION_TEXT } from '@/features/lifecycle/students/content';
import type { CaseScreenProps, StudentCaseDetail, StudentLinks } from '@/features/lifecycle/students/types';
import { CaseFrame } from './CaseFrame';

const TEXT = SUBMISSION_TEXT;
const KINDS: readonly SubmissionKind[] = ['draft', 'final'];

function SubmissionForm({ detail, links }: { detail: StudentCaseDetail; links: StudentLinks }) {
  const { researchCase } = detail;
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const submit = useMutation(submitFormalThesis);
  const { conflict, capture, clear } = useConflict();
  const [kind, setKind] = useState<SubmissionKind | null>(null);
  const [file, setFile] = useState<StoredFile | null>(null);
  const [fileError, setFileError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const step = !kind ? 1 : !file ? 2 : 3;
  const nextLabel = kind ? versionLabel({ kind, number: researchCase.versions.length + 1 }) : '—';
  const draftFile = researchCase.workingDraft.file;

  const send = async (version: number) => {
    if (!kind || !file) return;
    try {
      const updated = await submit.mutate(user, researchCase.id, kind, file, version);
      const created = updated.versions.at(-1);
      clear();
      setConfirming(false);
      toast.success(TEXT.submitted(nextLabel));
      void navigate(created ? links.submission(researchCase.id, created.id) : links.submissions(researchCase.id));
    } catch (caught) {
      setConfirming(false);
      if (!capture(caught)) toast.error(COMMON.saveFailed, caught instanceof Error ? caught.message : undefined);
    }
  };

  const onReview = () => {
    if (!file) {
      setFileError(TEXT.fileRequired);
      return;
    }
    setFileError(undefined);
    setConfirming(true);
  };

  return (
    <div className="flex flex-col gap-6">
      <Card padding="sm" className="flex flex-wrap items-center justify-between gap-3 px-5">
        <ol className="flex flex-wrap gap-x-6 gap-y-1">
          {[TEXT.steps.type, TEXT.steps.file, TEXT.steps.confirm].map((label, index) => (
            <li key={label} aria-current={step === index + 1 ? 'step' : undefined} className={cn('type-body-medium', step === index + 1 ? 'text-primary' : step > index + 1 ? 'text-fg' : 'text-fg-muted')}>
              {`${index + 1}  ${label}`}
            </li>
          ))}
        </ol>
        <StatusBadge tone="info">{TEXT.stepOf(step)}</StatusBadge>
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="type-section text-fg">{TEXT.typeTitle}</h2>
        <div role="radiogroup" aria-label={TEXT.typeTitle} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {KINDS.map((value) => (
            <ChoiceCard key={value} title={TEXT[value].title} description={TEXT[value].description} selected={kind === value} onSelect={() => setKind(value)} />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="type-section text-fg">{TEXT.fileTitle}</h2>
        <ThesisFilePicker label={TEXT.fileTitle} value={file} onChange={(next) => { setFile(next); setFileError(undefined); }} badge={TEXT.ready} />
        {!file && draftFile && (
          <div>
            <Button variant="subtle" size="sm" leftIcon="file" onClick={() => setFile(draftFile)}>
              {`${TEXT.useWorkingDraft} · ${draftFile.name}`}
            </Button>
          </div>
        )}
        {fileError && (
          <p role="alert" className="type-label text-danger">
            {fileError}
          </p>
        )}
      </section>

      <Card padding="lg">
        <CardHeader title={TEXT.summary} />
        <DescriptionList
          items={[
            { label: TEXT.fields.type, value: kind ? submissionKindLabel(kind) : '—' },
            { label: TEXT.fields.title, value: approvedTitle(researchCase)?.title ?? '—' },
            { label: TEXT.fields.next, value: nextLabel },
            { label: TEXT.fields.case, value: researchCase.id },
            { label: TEXT.fields.file, value: file?.name ?? '—' },
            { label: TEXT.fields.reviewers, value: researchCase.supervisors.map((item) => item.name).join(', ') },
          ]}
        />
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="type-label text-warning">{TEXT.warning}</p>
        <Button onClick={onReview} disabled={!kind}>
          {TEXT.review}
        </Button>
      </div>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void send(researchCase.version)}
        tone="info"
        icon="upload"
        title={TEXT.confirm.title(nextLabel)}
        description={TEXT.confirm.description}
        summary={kind && file ? TEXT.confirm.summary(submissionKindLabel(kind), file.name, researchCase.id) : null}
        confirmLabel={TEXT.confirm.submit}
        cancelLabel={TEXT.confirm.cancel}
        pending={submit.pending}
      />
      <ConflictDialog text={COMMON.conflict} conflict={conflict} onReview={clear} onRetry={() => void send(researchCase.version)} retrying={submit.pending} />
    </div>
  );
}

/** Formal Draft Thesis / Final Thesis submission (Figma S06) with explicit confirmation (Figma M01). */
export function NewSubmissionScreen({ caseId, links }: CaseScreenProps) {
  return (
    <CaseFrame caseId={caseId} links={links} tab="submissions" title={() => TEXT.title} description={() => TEXT.description}>
      {(detail) =>
        detail.submissionBlocker ? (
          <Panel
            tone="warning"
            icon
            title={TEXT.blocked}
            actions={
              <Link to={links.case(caseId)} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                {TEXT.backToCase}
              </Link>
            }
          >
            {detail.submissionBlocker}
          </Panel>
        ) : (
          <SubmissionForm detail={detail} links={links} />
        )
      }
    </CaseFrame>
  );
}
