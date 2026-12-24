import { useState } from 'react';
import { humanise, ThesisFilePicker } from '@/shared/components/lifecycle';
import { Button, Card, CardHeader, ConfirmDialog, Panel, StatusBadge } from '@/shared/components/ui';
import { APP_CONFIG } from '@/shared/config/app';
import { useQuery } from '@/shared/hooks/useQuery';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { dataChanges } from '@/mocks';
import type { StoredFile } from '@/shared/types/lifecycle';
import { formatDateTime } from '@/shared/utils/format';
import { getMyPostDefenseFile, listMyPostDefenseCycles, submitPostDefenseThesis, type StudentPostDefenseCycle } from '../api/postDefenseApi';

const TEXT = {
  title: 'Post-defense corrections',
  description: 'The corrections your defense panel asked for. Submit the corrected final thesis here; your supervisors then verify it.',
  items: 'Required corrections',
  noItems: 'The panel did not list separate items. Follow the defense remarks.',
  file: 'Corrected final thesis (PDF)',
  fileHint: 'Submitting creates a new thesis version that cannot be changed.',
  submit: 'Submit corrected thesis',
  confirmTitle: 'Submit the corrected thesis?',
  confirmText: 'This creates a new, permanent thesis version and sends it to your supervisors for verification.',
  submitted: 'Corrected thesis submitted for verification',
  failed: 'The corrected thesis could not be submitted',
  versions: 'Submitted versions',
  version: (n: number, date: string) => `Version ${n} · ${date}`,
  open: 'Open',
  openFailed: 'The file could not be opened',
  waiting: (owner: string) => `Waiting on: ${owner}.`,
  cleared: 'Graduate School cleared your corrections. The thesis moves to academic final approval.',
  returned: 'Changes requested',
  loadError: 'Post-defense corrections could not be loaded.',
} as const;

const sentence = (value: string) => {
  const text = humanise(value);
  return text.charAt(0).toUpperCase() + text.slice(1);
};

function CycleCard({ cycle }: { cycle: StudentPostDefenseCycle }) {
  const user = useCurrentUser();
  const toast = useToast();
  const [file, setFile] = useState<StoredFile | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const canSubmit = cycle.availableActions.some((item) => item.includes('submit'));
  const returned = cycle.verifications.filter((item) => item.reason && item.status.includes('change'));

  const submit = async () => {
    if (!file) return;
    setPending(true);
    try {
      // The revisions guard against a double submission, so each attempt gets its own key.
      await submitPostDefenseThesis(user, cycle, file, crypto.randomUUID());
      toast.success(TEXT.submitted);
      setFile(null);
    } catch (error) {
      toast.error(TEXT.failed, error instanceof Error ? error.message : undefined);
    } finally {
      setPending(false);
      setConfirming(false);
    }
  };

  const open = async (submissionId: string) => {
    const tab = window.open('', '_blank');
    try {
      const link = await getMyPostDefenseFile(cycle.id, submissionId);
      if (tab) tab.location.href = link.downloadUrl;
      else window.location.assign(link.downloadUrl);
    } catch (error) {
      tab?.close();
      toast.error(TEXT.openFailed, error instanceof Error ? error.message : undefined);
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-4">
      <CardHeader title={TEXT.title} description={TEXT.description} actions={<StatusBadge tone={cycle.clearance ? 'success' : canSubmit ? 'warning' : 'info'}>{sentence(cycle.status)}</StatusBadge>} />
      {cycle.clearance ? (
        <Panel tone="success" size="sm">
          {TEXT.cleared}
        </Panel>
      ) : (
        !canSubmit && <p className="type-label text-fg-muted">{TEXT.waiting(humanise(cycle.actionOwner))}</p>
      )}
      {returned.map((item) => (
        <Panel key={item.id} tone="warning" size="sm" title={TEXT.returned}>
          {item.reason}
        </Panel>
      ))}
      <div className="flex flex-col gap-2">
        <h3 className="type-body-medium text-fg">{TEXT.items}</h3>
        {cycle.items.length === 0 ? (
          <p className="type-label text-fg-muted">{TEXT.noItems}</p>
        ) : (
          <ol className="flex list-decimal flex-col gap-1 pl-5">
            {[...cycle.items]
              .sort((a, b) => a.position - b.position)
              .map((item) => (
                <li key={item.id} className="type-body text-fg">
                  {item.instruction}
                </li>
              ))}
          </ol>
        )}
      </div>
      {cycle.submissions.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="type-body-medium text-fg">{TEXT.versions}</h3>
          <ul className="flex flex-col gap-2">
            {[...cycle.submissions].reverse().map((submission) => (
              <li key={submission.id} className="flex flex-wrap items-center justify-between gap-2">
                <span className="type-label text-fg">{TEXT.version(submission.versionNumber, formatDateTime(submission.submittedAt))}</span>
                <Button variant="secondary" size="sm" leftIcon="download" onClick={() => void open(submission.id)}>
                  {TEXT.open}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {canSubmit && (
        <>
          <ThesisFilePicker label={TEXT.file} hint={TEXT.fileHint} value={file} onChange={setFile} disabled={pending} />
          <div className="flex justify-end">
            <Button disabled={!file} loading={pending} onClick={() => setConfirming(true)}>
              {TEXT.submit}
            </Button>
          </div>
          <ConfirmDialog
            open={confirming}
            title={TEXT.confirmTitle}
            description={TEXT.confirmText}
            confirmLabel={TEXT.submit}
            pending={pending}
            onConfirm={() => void submit()}
            onClose={() => setConfirming(false)}
          />
        </>
      )}
    </Card>
  );
}

/** Live post-defense correction workspaces for one case. Shows nothing when there are none. */
export function PostDefenseCorrections({ caseId }: { caseId: string }) {
  const cycles = useQuery(`student-post-defense:${caseId}`, () => (APP_CONFIG.useMocks ? Promise.resolve([]) : listMyPostDefenseCycles(caseId)), dataChanges.subscribe);
  if (cycles.status === 'error') {
    return (
      <Panel tone="warning" size="sm">
        {TEXT.loadError}
      </Panel>
    );
  }
  if (!cycles.data?.length) return null;
  return (
    <>
      {cycles.data.map((cycle) => (
        <CycleCard key={`${cycle.id}:${cycle.revision}`} cycle={cycle} />
      ))}
    </>
  );
}
