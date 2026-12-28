import { useRef, useState } from 'react';
import { ApiError } from '@/shared/api';
import { humanise } from '@/shared/components/lifecycle';
import { Button, Card, CardHeader, ConfirmDialog, Panel } from '@/shared/components/ui';
import { useQuery } from '@/shared/hooks/useQuery';
import { useToast } from '@/shared/hooks/useToast';
import { getFinalSignoff, signOffFinalThesis, subscribeToAcademicWorkspace } from '@/features/lifecycle/academic-workspace/api/academicApi';
import { CASE_TEXT } from '@/features/lifecycle/academic-workspace/content';

const TEXT = CASE_TEXT.signoff;

/**
 * Primary Supervisor sign-off of the final thesis (POST academic-final-approval with
 * action=supervisor_signoff). Shown only when the backend offers the action or it is done.
 */
export function FinalSignoffCard({ caseId }: { caseId: string }) {
  const toast = useToast();
  const view = useQuery(`academic:signoff:${caseId}`, () => getFinalSignoff(caseId), subscribeToAcademicWorkspace);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const retry = useRef<{ revision: number; key: string } | null>(null);

  const data = view.data;
  if (!data) return null;
  const canSign = data.availableActions.includes('supervisor_signoff');
  if (!canSign && !data.supervisorSignoffId) return null;

  const signOff = async () => {
    if (retry.current?.revision !== data.caseRevision) retry.current = { revision: data.caseRevision, key: crypto.randomUUID() };
    setSaving(true);
    try {
      await signOffFinalThesis(data, retry.current.key);
      retry.current = null;
      toast.success(TEXT.done);
    } catch (error) {
      toast.error(TEXT.failed, error instanceof ApiError && error.status === 409 ? TEXT.conflict : error instanceof Error ? error.message : undefined);
    } finally {
      setSaving(false);
      setOpen(false);
      view.refetch();
    }
  };

  return (
    <Card padding="lg" className="flex flex-col gap-3">
      <CardHeader className="mb-0" title={TEXT.title} />
      {data.approvedAt ? (
        <Panel tone="success" size="sm">{TEXT.approved}</Panel>
      ) : data.supervisorSignoffId ? (
        <Panel tone="info" size="sm">{TEXT.signed}</Panel>
      ) : (
        <>
          <p className="type-body text-fg-muted">{TEXT.text}</p>
          {data.blockedReasons.length > 0 && <p className="type-caption text-fg-muted">{data.blockedReasons.map(humanise).join(' · ')}</p>}
          <div>
            <Button onClick={() => setOpen(true)}>{TEXT.button}</Button>
          </div>
        </>
      )}
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => void signOff()}
        pending={saving}
        title={TEXT.confirmTitle}
        description={TEXT.confirmText}
        summary={humanise(data.outcomeCategory)}
        tone="warning"
        icon="warning"
        confirmLabel={TEXT.confirmLabel}
      />
    </Card>
  );
}
