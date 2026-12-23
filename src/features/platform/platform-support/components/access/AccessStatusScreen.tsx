import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ACCESS_STATUS_LABELS, AccessStatusBadge } from '@/shared/components/platform';
import { Button, buttonClasses, Card, CardHeader, ConfirmDialog, DescriptionList, PageHeader, Panel, QueryView, SkeletonDetail, StepList, Timeline } from '@/shared/components/ui';
import type { PanelTone } from '@/shared/components/ui/variants';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { AccessRequestStatus } from '@/shared/types/platform';
import { formatDateTime, formatTime } from '@/shared/utils/format';
import { withdrawAccess } from '@/features/platform/platform-support/api/supportApi';
import { ACCESS_STATUS_TEXT, PS_COMMON, QUEUE_TEXT } from '@/features/platform/platform-support/content';
import { useAccessRequest } from '@/features/platform/platform-support/hooks';
import type { LinksProps, SupportAccessView } from '@/features/platform/platform-support/types';
import { APP_CONFIG } from '@/shared/config/app';

const TEXT = ACCESS_STATUS_TEXT;

const STATE_TONES: Record<AccessRequestStatus, PanelTone> = {
  pending: 'warning',
  active: 'success',
  rejected: 'danger',
  expired: 'neutral',
  revoked: 'neutral',
  ended: 'neutral',
};

export interface AccessStatusScreenProps extends LinksProps {
  requestId: string;
}

const stepsFor = (request: SupportAccessView) => {
  const decided = request.status !== 'pending' && request.decidedBy !== null;
  const started = request.activatedAt !== null;
  const closed = request.endedAt !== null || request.status === 'rejected';
  return [
    { id: 'submitted', title: TEXT.steps.submitted, description: formatDateTime(request.requestedAt), done: true },
    {
      id: 'decision',
      title: TEXT.steps.decision,
      description: decided ? `${ACCESS_STATUS_LABELS[request.status === 'rejected' ? 'rejected' : 'active']} · ${request.decidedBy ?? ''}` : undefined,
      done: decided,
    },
    { id: 'session', title: TEXT.steps.session, description: request.activatedAt ? formatDateTime(request.activatedAt) : undefined, done: started },
    { id: 'closed', title: TEXT.steps.closed, description: request.endedAt ? formatDateTime(request.endedAt) : undefined, done: closed },
  ];
};

function Withdraw({ request }: { request: SupportAccessView }) {
  const user = useCurrentUser();
  const toast = useToast();
  const withdraw = useMutation(withdrawAccess);
  const [open, setOpen] = useState(false);

  const confirm = async () => {
    await withdraw.mutate(user, request.id);
    toast.success(TEXT.withdrawn);
    setOpen(false);
  };

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        {TEXT.withdraw}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => void confirm()}
        pending={withdraw.pending}
        tone="warning"
        icon="closeCircle"
        title={TEXT.withdrawTitle}
        description={TEXT.withdrawText}
        summary={`${request.reference} · ${request.scope}`}
        confirmLabel={TEXT.withdrawConfirm}
        confirmVariant="danger"
        cancelLabel={PS_COMMON.cancel}
      />
    </>
  );
}

function StateActions({ request, links }: { request: SupportAccessView } & LinksProps) {
  // The backend has no withdraw step; a pending request is left to the institution.
  if (request.status === 'pending') return APP_CONFIG.useMocks ? <Withdraw request={request} /> : null;
  if (request.status === 'active') {
    return (
      <Link to={links.session(request.id)} className={buttonClasses({ size: 'sm' })}>
        {TEXT.openSession}
      </Link>
    );
  }
  return (
    <Link to={links.requestAccess(request.ticketId)} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
      {TEXT.newRequest}
    </Link>
  );
}

/** Progress of one access request from submission to close. */
export function AccessStatusScreen({ requestId, links }: AccessStatusScreenProps) {
  const request = useAccessRequest(requestId);

  return (
    <QueryView query={request} loading={<SkeletonDetail />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: QUEUE_TEXT.title, to: links.queue }, { label: item.ticketReference, to: links.ticket(item.ticketId) }, { label: item.reference }]}
            eyebrow={TEXT.subtitle(item.reference)}
            title={item.scope}
            description={`${item.institutionName} · ${PS_COMMON.minutes(item.durationMinutes)}`}
            actions={<AccessStatusBadge status={item.status} />}
          />
          <Panel
            key={item.status}
            tone={STATE_TONES[item.status]}
            icon
            className="animate-rise"
            title={item.status === 'rejected' ? TEXT.rejectedTitle : ACCESS_STATUS_LABELS[item.status]}
            actions={<StateActions request={item} links={links} />}
          >
            {item.status === 'rejected' && item.decisionNote ? item.decisionNote : TEXT.states[item.status]}
          </Panel>
          <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <Card>
              <CardHeader title={TEXT.stepsTitle} />
              <StepList steps={stepsFor(item)} />
            </Card>
            <Card>
              <CardHeader title={TEXT.detailsTitle} />
              <DescriptionList
                items={[
                  { label: TEXT.fields.institution, value: item.institutionShortName },
                  { label: TEXT.fields.ticket, value: item.ticketReference },
                  { label: TEXT.fields.module, value: item.module },
                  { label: TEXT.fields.caseRef, value: item.caseRef },
                  { label: TEXT.fields.duration, value: PS_COMMON.minutes(item.durationMinutes) },
                  { label: TEXT.fields.requested, value: formatDateTime(item.requestedAt) },
                  ...(item.decisionNote ? [{ label: TEXT.fields.decisionNote, value: item.decisionNote }] : []),
                ]}
              />
            </Card>
          </div>
          <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel title={TEXT.reasonTitle}>{item.reason}</Panel>
            {item.activity.length > 0 && (
              <Card>
                <CardHeader title={TEXT.activityTitle} />
                <Timeline items={item.activity.map((entry) => ({ id: entry.id, time: formatTime(entry.at), title: entry.text, tone: 'info' as const }))} />
              </Card>
            )}
          </div>
        </div>
      )}
    </QueryView>
  );
}
