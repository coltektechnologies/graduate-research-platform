import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { ApiError } from '@/shared/api';
import { humanise, stageLabel } from '@/shared/components/lifecycle';
import {
  Button,
  buttonClasses,
  Card,
  ConfirmDialog,
  DescriptionList,
  EmptyState,
  PageHeader,
  Panel,
  QueryView,
  StatusBadge,
} from '@/shared/components/ui';
import { useAccess } from '@/shared/hooks/useAccess';
import { useQuery } from '@/shared/hooks/useQuery';
import { useToast } from '@/shared/hooks/useToast';
import { approveFinalThesis, getFinalApproval, getFinalApprovalFile, listFinalApprovals } from '../api/completionApi';
import { COMPLETION_TEXT } from '../content/completion';
import { useInstitutionId } from '../hooks/useStudents';

const TEXT = COMPLETION_TEXT.finalApproval;

const STATE_TONE: Record<string, 'success' | 'warning' | 'info'> = { ready: 'success', blocked: 'warning', approved: 'info' };

// ---------------------------------------------------------------- queue

export function GraduateSchoolFinalApprovalQueue() {
  const institutionId = useInstitutionId();
  const queue = useQuery(`final-approvals:${institutionId}`, () => listFinalApprovals(institutionId));

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.queueTitle} description={TEXT.queueDescription} />
      <QueryView
        query={queue}
        error={{ title: TEXT.queueError }}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="audit" title={TEXT.queueEmpty} description={TEXT.queueEmptyText} />}
      >
        {(list) => (
          <ul className="flex flex-col gap-3">
            {list.map((item) => (
              <li key={item.id}>
                <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(10rem,1fr)_minmax(12rem,1.5fr)_10rem_7.5rem] md:items-center">
                  <div className="min-w-0">
                    <h2 className="text-body font-semibold text-fg">{item.studentName}</h2>
                    <p className="text-caption text-fg-muted">{item.programme}</p>
                  </div>
                  <p className="text-caption text-fg">{item.currentApprovedTitle ?? TEXT.untitled}</p>
                  <StatusBadge tone="info">{stageLabel(item.currentStage)}</StatusBadge>
                  <Link
                    to={buildPath(PATHS.graduateSchool.finalApproval, { caseId: item.id })}
                    className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
                  >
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

// ---------------------------------------------------------------- one case

export function GraduateSchoolAcademicFinalApproval({ caseId }: { caseId: string }) {
  const institutionId = useInstitutionId();
  const toast = useToast();
  const access = useAccess();
  const readiness = useQuery(`final-approval:${institutionId}:${caseId}`, () => getFinalApproval(institutionId, caseId));
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const retry = useRef<{ revision: number; key: string } | null>(null);

  const notFound = readiness.error instanceof ApiError && (readiness.error.status === 404 || readiness.error.status === 403);
  if (readiness.status === 'error' && notFound) {
    return (
      <EmptyState
        icon="audit"
        title={TEXT.notFound}
        action={
          <Link to={PATHS.graduateSchool.finalApprovals} className={buttonClasses({ variant: 'secondary' })}>
            {TEXT.back}
          </Link>
        }
      />
    );
  }

  const download = async () => {
    setDownloading(true);
    try {
      const file = await getFinalApprovalFile(institutionId, caseId);
      window.open(file.downloadUrl, '_blank', 'noopener');
    } catch (error) {
      toast.error(TEXT.downloadFailed, error instanceof Error ? error.message : undefined);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <QueryView query={readiness}>
      {(data) => {
        // The backend lists 'approve' only for an actor it allows; the role check keeps other roles from seeing the button.
        const canApprove =
          data.availableActions.includes('approve') &&
          (!access.live || access.hasRole('graduate_school_admin', 'graduate_school_staff', 'academic_final_approver'));
        const approve = async () => {
          if (retry.current?.revision !== data.caseRevision) retry.current = { revision: data.caseRevision, key: crypto.randomUUID() };
          setSaving(true);
          try {
            await approveFinalThesis(institutionId, data, retry.current.key);
            retry.current = null;
            toast.success(TEXT.approved);
          } catch (error) {
            toast.error(TEXT.approve, error instanceof ApiError && error.status === 409 ? TEXT.conflict : error instanceof Error ? error.message : undefined);
          } finally {
            setSaving(false);
            setConfirmOpen(false);
            readiness.refetch();
          }
        };

        return (
          <div className="flex animate-rise flex-col gap-6">
            <PageHeader
              title={data.studentName}
              description={data.title ?? TEXT.untitled}
              breadcrumbs={[{ label: TEXT.queueTitle, to: PATHS.graduateSchool.finalApprovals }, { label: data.studentName }]}
              actions={<StatusBadge tone={STATE_TONE[data.status] ?? 'info'}>{TEXT.states[data.status] ?? humanise(data.status)}</StatusBadge>}
            />

            <Card padding="lg">
              <DescriptionList
                items={[
                  { label: TEXT.outcome, value: humanise(data.outcomeCategory) },
                  { label: TEXT.stage, value: stageLabel(data.stage) },
                  { label: TEXT.signoff, value: data.supervisorSignoffId ? TEXT.signedOff : TEXT.notSignedOff },
                  {
                    label: TEXT.status,
                    value: data.approvedAt ? TEXT.approvedOn(new Date(data.approvedAt).toLocaleDateString()) : (TEXT.states[data.status] ?? humanise(data.status)),
                  },
                ]}
              />
            </Card>

            {data.blockedReasons.length > 0 && (
              <Panel tone="warning" size="sm" title={TEXT.blockedTitle}>
                {data.blockedReasons.map(humanise).join(' · ')}
              </Panel>
            )}

            {data.availableActions.includes('approve') && !canApprove && (
              <Panel tone="info" size="sm">
                {TEXT.notAllowed}
              </Panel>
            )}

            <div className="flex flex-wrap justify-end gap-3">
              {data.fileRoute && (
                <Button variant="secondary" leftIcon="download" onClick={() => void download()} loading={downloading}>
                  {TEXT.download}
                </Button>
              )}
              {canApprove && <Button onClick={() => setConfirmOpen(true)}>{TEXT.approve}</Button>}
            </div>

            <ConfirmDialog
              open={confirmOpen}
              onClose={() => setConfirmOpen(false)}
              onConfirm={() => void approve()}
              pending={saving}
              title={TEXT.confirmTitle}
              description={TEXT.confirmText}
              summary={`${data.studentName} · ${data.title ?? TEXT.untitled} · ${humanise(data.outcomeCategory)}`}
              tone="danger"
              icon="warning"
              confirmLabel={TEXT.confirmLabel}
            />
          </div>
        );
      }}
    </QueryView>
  );
}
