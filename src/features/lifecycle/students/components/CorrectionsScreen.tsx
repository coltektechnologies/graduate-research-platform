import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CORRECTION_SOURCE_LABELS, CorrectionStatusBadge, ThesisFilePicker } from '@/shared/components/lifecycle';
import { Button, Card, CardHeader, ConfirmDialog, ConflictDialog, EmptyState, Panel, Textarea } from '@/shared/components/ui';
import { Icon } from '@/shared/components/icons';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { CorrectionCycle, ResearchCase, StoredFile } from '@/shared/types/lifecycle';
import { cn } from '@/shared/utils/cn';
import { formatDate } from '@/shared/utils/format';
import { versionLabel } from '@/shared/utils/lifecycle';
import { saveCorrections, submitCorrections, type CorrectionProgress } from '@/features/lifecycle/students/api/studentApi';
import { COMMON, CORRECTIONS_TEXT } from '@/features/lifecycle/students/content';
import type { CaseScreenProps, StudentLinks } from '@/features/lifecycle/students/types';
import { CaseFrame } from './CaseFrame';
import { PostDefenseCorrections } from './PostDefenseCorrections';

const TEXT = CORRECTIONS_TEXT;

const labelFor = (researchCase: ResearchCase, versionId: string | null) => {
  const version = versionId ? researchCase.versions.find((item) => item.id === versionId) : undefined;
  return version ? versionLabel(version) : '—';
};

function CycleHeader({ cycle, researchCase }: { cycle: CorrectionCycle; researchCase: ResearchCase }) {
  return (
    <Panel tone={cycle.status === 'open' ? 'warning' : cycle.status === 'submitted' ? 'info' : 'success'} className="items-start sm:flex-col sm:items-start">
      <div className="flex flex-col gap-2">
        <CorrectionStatusBadge status={cycle.status} size="sm" />
        <p className="type-card-heading text-fg">{TEXT.cycleTitle(cycle.number, labelFor(researchCase, cycle.sourceVersionId))}</p>
        <p className="type-label text-fg-muted">{TEXT.cycleMeta(formatDate(cycle.requestedAt), formatDate(cycle.dueAt), CORRECTION_SOURCE_LABELS[cycle.source])}</p>
        {cycle.returnNotes.map((item) => (
          <p key={item.at} className="type-label text-warning">
            {TEXT.returned(item.by, item.note)}
          </p>
        ))}
      </div>
    </Panel>
  );
}

function OpenCycleEditor({ cycle, researchCase }: { cycle: CorrectionCycle; researchCase: ResearchCase }) {
  const user = useCurrentUser();
  const toast = useToast();
  const save = useMutation(saveCorrections);
  const submit = useMutation(submitCorrections);
  const { conflict, capture, clear } = useConflict();
  const [addressed, setAddressed] = useState<Record<string, boolean>>(() => Object.fromEntries(cycle.requirements.map((item) => [item.id, item.addressed])));
  const [response, setResponse] = useState(cycle.response);
  const [workingFile, setWorkingFile] = useState<StoredFile | null>(cycle.workingFile);
  const [errors, setErrors] = useState<string[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [lastAction, setLastAction] = useState<'save' | 'submit'>('save');
  const progress: CorrectionProgress = { addressed, response, workingFile };
  const doneCount = cycle.requirements.filter((item) => addressed[item.id]).length;
  const pending = save.pending || submit.pending;

  const run = async (action: 'save' | 'submit', version: number) => {
    setLastAction(action);
    try {
      if (action === 'save') {
        await save.mutate(user, cycle.id, progress, version);
        toast.success(TEXT.saved);
      } else {
        await submit.mutate(user, cycle.id, progress, version);
        toast.success(TEXT.submitted);
      }
      setConfirming(false);
      clear();
    } catch (caught) {
      setConfirming(false);
      if (!capture(caught)) toast.error(COMMON.saveFailed, caught instanceof Error ? caught.message : undefined);
    }
  };

  const onSubmit = () => {
    const problems: string[] = [];
    if (doneCount < cycle.requirements.length) problems.push(TEXT.validation.unaddressed);
    if (!response.trim()) problems.push(TEXT.validation.response);
    if (!workingFile) problems.push(TEXT.validation.file);
    setErrors(problems);
    if (problems.length === 0) setConfirming(true);
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card padding="lg" className="flex flex-col gap-4">
          <CardHeader className="mb-0" title={TEXT.required} />
          <ul className="flex flex-col gap-3">
            {cycle.requirements.map((item) => {
              const checked = addressed[item.id] ?? false;
              return (
                <li key={item.id}>
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={checked}
                      onChange={(event) => setAddressed((current) => ({ ...current, [item.id]: event.target.checked }))}
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        'mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-xs border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-primary',
                        checked ? 'border-success/30 bg-success-soft text-success' : 'border-border bg-surface-muted',
                      )}
                    >
                      {checked && <Icon name="check" size="xs" />}
                    </span>
                    <span className="type-body text-fg">{item.label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          <p className="type-caption text-fg-muted">{TEXT.addressedCount(doneCount, cycle.requirements.length)}</p>
        </Card>
        <Card padding="lg" className="flex flex-col gap-4">
          <CardHeader className="mb-0" title={TEXT.workingFile} />
          <ThesisFilePicker label={TEXT.replace} value={workingFile} onChange={setWorkingFile} badge={TEXT.workingCopy} />
          <p className="type-body text-fg-muted">{TEXT.workingNote}</p>
        </Card>
      </div>

      <Card padding="lg" className="flex flex-col gap-4">
        <CardHeader className="mb-0" title={TEXT.response} description={TEXT.responseText} />
        <Textarea aria-label={TEXT.response} rows={3} placeholder={TEXT.responsePlaceholder} value={response} onChange={(event) => setResponse(event.target.value)} />
        {errors.length > 0 && (
          <ul role="alert" className="flex flex-col gap-1 type-label text-danger">
            {errors.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => void run('save', cycle.version)} loading={save.pending} disabled={pending}>
            {TEXT.save}
          </Button>
          <Button onClick={onSubmit} disabled={pending}>
            {TEXT.submit}
          </Button>
        </div>
      </Card>

      <Panel size="sm">{TEXT.note(labelFor(researchCase, cycle.sourceVersionId))}</Panel>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void run('submit', cycle.version)}
        tone="info"
        icon="upload"
        title={TEXT.confirm.title}
        description={TEXT.confirm.description}
        summary={workingFile ? `${workingFile.name} · ${TEXT.cycleTitle(cycle.number, labelFor(researchCase, cycle.sourceVersionId))}` : null}
        confirmLabel={TEXT.confirm.submit}
        pending={submit.pending}
      />
      <ConflictDialog text={COMMON.conflict} conflict={conflict} onReview={clear} onRetry={() => void run(lastAction, cycle.version)} retrying={pending} />
    </>
  );
}

function CycleHistory({ cycles, researchCase, links }: { cycles: CorrectionCycle[]; researchCase: ResearchCase; links: StudentLinks }) {
  if (cycles.length === 0) return null;
  return (
    <Card padding="lg">
      <CardHeader title={TEXT.history} />
      <ol className="flex flex-col divide-y divide-border">
        {cycles.map((cycle) => (
          <li key={cycle.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-1">
              <p className="type-body-medium text-fg">{TEXT.cycleTitle(cycle.number, labelFor(researchCase, cycle.sourceVersionId))}</p>
              <p className="type-label text-fg-muted">{TEXT.cycleMeta(formatDate(cycle.requestedAt), formatDate(cycle.dueAt), CORRECTION_SOURCE_LABELS[cycle.source])}</p>
            </div>
            <div className="flex items-center gap-3">
              {cycle.correctedVersionId && (
                <Link to={links.submission(researchCase.id, cycle.correctedVersionId)} className="type-label text-primary hover:underline">
                  {`${TEXT.correctedVersion}: ${labelFor(researchCase, cycle.correctedVersionId)}`}
                </Link>
              )}
              <CorrectionStatusBadge status={cycle.status} size="sm" />
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}

/** Correction requirements, working file and corrected-version submission (Figma S09). */
export function CorrectionsScreen({ caseId, links }: CaseScreenProps) {
  return (
    <CaseFrame caseId={caseId} links={links} tab="corrections" description={() => TEXT.description}>
      {({ researchCase, cycles }) => {
        const active = cycles.find((cycle) => cycle.status === 'open') ?? cycles.find((cycle) => cycle.status === 'submitted');
        const history = cycles.filter((cycle) => cycle !== active);
        return (
          <div className="flex flex-col gap-6">
            <PostDefenseCorrections caseId={researchCase.id} />
            {!active && cycles.length === 0 && <EmptyState icon="clipboardCheck" title={TEXT.noneTitle} description={TEXT.noneText} />}
            {active && <CycleHeader cycle={active} researchCase={researchCase} />}
            {active?.status === 'open' && researchCase.status === 'active' && <OpenCycleEditor key={`${active.id}:${active.version}`} cycle={active} researchCase={researchCase} />}
            {active?.status === 'submitted' && (
              <Panel tone="info" title={TEXT.submittedTitle(active.number)} size="sm">
                {TEXT.submittedText(labelFor(researchCase, active.correctedVersionId))}
              </Panel>
            )}
            <CycleHistory cycles={history} researchCase={researchCase} links={links} />
          </div>
        );
      }}
    </CaseFrame>
  );
}
