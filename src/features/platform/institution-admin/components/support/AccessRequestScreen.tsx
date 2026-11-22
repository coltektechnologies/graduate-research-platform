import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { ACCESS_STATUS_LABELS, AccessStatusBadge } from '@/shared/components/platform';
import { Button, buttonClasses, Card, CardHeader, ConfirmDialog, DescriptionList, PageHeader, Panel, QueryView, SkeletonDetail, Textarea } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDateTime } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { approveAccess, rejectAccess, type AccessRequestDetail } from '@/features/platform/institution-admin/api/supportApi';
import { IA_COMMON } from '@/features/platform/institution-admin/content/common';
import { ACCESS_HUB_TEXT, ACCESS_REQUEST_TEXT, SUPPORT_INBOX_TEXT } from '@/features/platform/institution-admin/content/support';
import { useAccessRequest } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = ACCESS_REQUEST_TEXT;
type Decision = 'approve' | 'reject';

export interface AccessRequestScreenProps extends LinksProps {
  requestId: string;
}

function BoundaryList({ title, items, tone }: { title: string; items: readonly string[]; tone: 'success' | 'danger' }) {
  return (
    <Card className="flex flex-col gap-3">
      <CardHeader className="mb-0" title={title} />
      <ul className="stagger flex flex-col gap-2">
        {items.map((item, index) => (
          <li key={item} style={staggerStyle(index)} className="flex items-start gap-2 type-body text-fg">
            <Icon name={tone === 'success' ? 'check' : 'ban'} size="sm" className={tone === 'success' ? 'mt-0.5 text-success' : 'mt-0.5 text-danger'} />
            {item}
          </li>
        ))}
      </ul>
    </Card>
  );
}

function DecisionPanel({ request, links }: { request: AccessRequestDetail } & LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const approve = useMutation(approveAccess);
  const reject = useMutation(rejectAccess);
  const [note, setNote] = useState('');
  const [decision, setDecision] = useState<Decision | null>(null);
  const [error, setError] = useState<string | null>(null);

  const confirm = async () => {
    if (decision === 'reject' && !note.trim()) {
      setError(TEXT.rejectRequired);
      return;
    }
    if (decision === 'approve') {
      await approve.mutate(user, request.id, note.trim());
      toast.success(TEXT.approved);
      void navigate(links.supportSession(request.id));
    } else {
      await reject.mutate(user, request.id, note.trim());
      toast.success(TEXT.rejected);
    }
    setDecision(null);
  };

  const approving = decision === 'approve';

  return (
    <Card className="flex flex-col gap-4">
      <Textarea label={TEXT.noteLabel} placeholder={TEXT.notePlaceholder} rows={3} value={note} error={decision ? null : error} onChange={(e) => setNote(e.target.value)} />
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <Button
          variant="secondary"
          onClick={() => {
            setError(null);
            setDecision('reject');
          }}
        >
          {TEXT.reject}
        </Button>
        <Button
          leftIcon="shield"
          onClick={() => {
            setError(null);
            setDecision('approve');
          }}
        >
          {TEXT.approve}
        </Button>
      </div>
      <ConfirmDialog
        open={decision !== null}
        onClose={() => setDecision(null)}
        onConfirm={() => void confirm()}
        pending={approve.pending || reject.pending}
        tone={approving ? 'success' : 'danger'}
        icon={approving ? 'shield' : 'ban'}
        title={approving ? TEXT.approveTitle : TEXT.rejectTitle}
        description={approving ? TEXT.approveText(request.requesterName, ACCESS_HUB_TEXT.duration(request.durationMinutes)) : TEXT.rejectText}
        summaryTone={approving ? 'info' : 'neutral'}
        summary={
          <ul className="flex flex-col gap-1">
            <li>{request.scope}</li>
            <li>{`${request.module} · ${request.caseRef}`}</li>
            {note.trim() && <li className="text-fg-muted">{note.trim()}</li>}
          </ul>
        }
        confirmLabel={approving ? TEXT.approveConfirm : TEXT.rejectConfirm}
        confirmVariant={approving ? 'primary' : 'danger'}
        cancelLabel={IA_COMMON.cancel}
      >
        {!approving && error && (
          <p role="alert" className="animate-shake type-caption text-danger">
            {error}
          </p>
        )}
      </ConfirmDialog>
    </Card>
  );
}

/** Review of one Platform Support access request, with approve and reject. */
export function AccessRequestScreen({ requestId, links }: AccessRequestScreenProps) {
  const request = useAccessRequest(requestId);

  return (
    <QueryView query={request} loading={<SkeletonDetail />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[
              { label: SUPPORT_INBOX_TEXT.title, to: links.support },
              { label: ACCESS_HUB_TEXT.title, to: links.supportAccess },
              { label: item.reference },
            ]}
            eyebrow={TEXT.subtitle(item.reference)}
            title={item.scope}
            description={ACCESS_HUB_TEXT.requestedBy(item.requesterName)}
            actions={<AccessStatusBadge status={item.status} />}
          />
          <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Card>
              <CardHeader title={TEXT.requestTitle} />
              <DescriptionList
                items={[
                  { label: TEXT.fields.requester, value: item.requesterName },
                  { label: TEXT.fields.ticket, value: `${item.ticketReference} · ${item.ticketTitle}` },
                  { label: TEXT.fields.module, value: item.module },
                  { label: TEXT.fields.caseRef, value: item.caseRef },
                  { label: TEXT.fields.scope, value: item.scope },
                  { label: TEXT.fields.duration, value: ACCESS_HUB_TEXT.duration(item.durationMinutes) },
                  { label: TEXT.fields.requested, value: formatDateTime(item.requestedAt) },
                  ...(item.decidedBy ? [{ label: TEXT.fields.decision, value: `${ACCESS_STATUS_LABELS[item.status]} · ${item.decidedBy}` }] : []),
                  ...(item.decisionNote ? [{ label: TEXT.fields.decisionNote, value: item.decisionNote }] : []),
                ]}
              />
            </Card>
            <Panel tone="neutral" title={TEXT.reasonTitle} className="self-start">
              {item.reason}
            </Panel>
          </div>
          <div className="stagger grid grid-cols-1 gap-4 md:grid-cols-2">
            <BoundaryList title={TEXT.allowedTitle} items={TEXT.allowed} tone="success" />
            <BoundaryList title={TEXT.blockedTitle} items={TEXT.blocked} tone="danger" />
          </div>
          {item.status === 'pending' ? (
            <DecisionPanel request={item} links={links} />
          ) : (
            <Panel
              key={item.status}
              className="animate-rise"
              tone={item.status === 'active' ? 'success' : 'neutral'}
              icon
              title={TEXT.decidedTitle(ACCESS_STATUS_LABELS[item.status])}
              actions={
                item.status === 'active' ? (
                  <Link to={links.supportSession(item.id)} className={buttonClasses({ size: 'sm' })}>
                    {TEXT.openSession}
                  </Link>
                ) : undefined
              }
            >
              {item.decisionNote ?? '—'}
            </Panel>
          )}
        </div>
      )}
    </QueryView>
  );
}
