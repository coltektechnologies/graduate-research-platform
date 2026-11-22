import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AccessStatusBadge, TICKET_CATEGORY_LABELS, TicketStatusBadge } from '@/shared/components/platform';
import { Avatar, Button, Card, CardHeader, ConfirmDialog, DescriptionList, PageHeader, Panel, QueryView, SkeletonDetail, Textarea } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { cn } from '@/shared/utils/cn';
import { formatDateTime } from '@/shared/utils/format';
import { isTicketOpen } from '@/shared/utils/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { escalateTicket, replyToTicket, resolveTicket, type TenantTicketView } from '@/features/platform/institution-admin/api/supportApi';
import { IA_COMMON } from '@/features/platform/institution-admin/content/common';
import { SUPPORT_INBOX_TEXT, TICKET_TEXT } from '@/features/platform/institution-admin/content/support';
import { useTenantTicket } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = TICKET_TEXT;

export interface TicketScreenProps extends LinksProps {
  ticketId: string;
}

type Decision = 'escalate' | 'resolve' | null;

function Conversation({ ticket }: { ticket: TenantTicketView }) {
  const user = useCurrentUser();
  const toast = useToast();
  const reply = useMutation(replyToTicket);
  const [body, setBody] = useState('');
  const closed = !isTicketOpen(ticket);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!body.trim()) return;
    await reply.mutate(user, ticket.id, body.trim());
    setBody('');
    toast.success(TEXT.sent);
  };

  return (
    <Card className="flex flex-col gap-4">
      <CardHeader className="mb-0" title={TEXT.conversationTitle} />
      {ticket.messages.length === 0 ? (
        <p className="type-caption text-fg-muted">{TEXT.noMessages}</p>
      ) : (
        <ol className="stagger flex flex-col gap-3">
          {ticket.messages.map((message, index) => {
            const mine = message.author === user.name;
            return (
              <li key={message.id} style={staggerStyle(index)} className={cn('flex gap-3', mine && 'flex-row-reverse')}>
                <Avatar name={message.author} size="sm" />
                <div className={cn('flex max-w-[85%] min-w-0 flex-col gap-1 rounded-md px-4 py-3', mine ? 'bg-primary-soft' : 'bg-surface-muted')}>
                  <p className="type-label text-fg">
                    {message.author} <span className="font-normal text-fg-muted">· {message.authorRole}</span>
                  </p>
                  <p className="type-body text-fg">{message.body}</p>
                  <p className="type-caption text-fg-subtle">{formatDateTime(message.at)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      {!closed && (
        <form onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-2">
          <Textarea aria-label={TEXT.replyLabel} placeholder={TEXT.replyPlaceholder} rows={3} value={body} onChange={(e) => setBody(e.target.value)} />
          <div className="flex justify-end">
            <Button type="submit" leftIcon="send" loading={reply.pending} disabled={!body.trim()}>
              {TEXT.send}
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}

function AccessCard({ ticket, links }: { ticket: TenantTicketView } & LinksProps) {
  return (
    <Card className="flex flex-col gap-3">
      <CardHeader className="mb-0" title={TEXT.accessTitle} />
      {ticket.access.length === 0 ? (
        <p className="type-caption text-fg-muted">{TEXT.accessNone}</p>
      ) : (
        ticket.access.map((request) => (
          <Link
            key={request.id}
            to={request.status === 'active' ? links.supportSession(request.id) : links.supportAccessRequest(request.id)}
            className="flex items-center justify-between gap-3 rounded-sm border border-border p-3 transition-[border-color,transform] duration-150 hover:-translate-y-px hover:border-border-strong"
          >
            <div className="flex min-w-0 flex-col">
              <span className="type-label text-fg">{request.reference}</span>
              <span className="truncate type-caption text-fg-muted">{request.scope}</span>
            </div>
            <AccessStatusBadge status={request.status} />
          </Link>
        ))
      )}
    </Card>
  );
}

function Actions({ ticket }: { ticket: TenantTicketView }) {
  const user = useCurrentUser();
  const toast = useToast();
  const escalate = useMutation(escalateTicket);
  const resolve = useMutation(resolveTicket);
  const [decision, setDecision] = useState<Decision>(null);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isTicketOpen(ticket)) {
    return (
      <Panel tone="success" icon title={TEXT.resolvedTitle}>
        {ticket.resolutionNote}
      </Panel>
    );
  }

  if (ticket.owner === 'platform') {
    return (
      <Panel tone="info" icon title={TEXT.escalatedTitle}>
        {ticket.escalationSummary}
      </Panel>
    );
  }

  const open = (next: Decision) => {
    setText(next === 'escalate' ? ticket.summary : '');
    setError(null);
    setDecision(next);
  };

  const confirm = async () => {
    if (!text.trim()) {
      setError(decision === 'escalate' ? TEXT.summaryRequired : TEXT.resolutionRequired);
      return;
    }
    if (decision === 'escalate') {
      await escalate.mutate(user, ticket.id, text.trim());
      toast.success(TEXT.escalated);
    } else {
      await resolve.mutate(user, ticket.id, text.trim());
      toast.success(TEXT.resolved);
    }
    setDecision(null);
  };

  const escalating = decision === 'escalate';

  return (
    <Card className="flex flex-col gap-3">
      <CardHeader className="mb-0" title={TEXT.escalateTitle} description={TEXT.escalateText} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button leftIcon="external" onClick={() => open('escalate')}>
          {TEXT.escalateAction}
        </Button>
        <Button variant="secondary" leftIcon="check" onClick={() => open('resolve')}>
          {TEXT.resolveAction}
        </Button>
      </div>
      <ConfirmDialog
        open={decision !== null}
        onClose={() => setDecision(null)}
        onConfirm={() => void confirm()}
        pending={escalate.pending || resolve.pending}
        tone={escalating ? 'warning' : 'success'}
        icon={escalating ? 'external' : 'check'}
        title={escalating ? TEXT.escalateDialogTitle : TEXT.resolveDialogTitle}
        description={escalating ? TEXT.escalateDialogText : TEXT.resolveDialogText}
        confirmLabel={escalating ? TEXT.escalateAction : TEXT.resolveAction}
        cancelLabel={IA_COMMON.cancel}
      >
        <Textarea
          label={escalating ? TEXT.summaryLabel : TEXT.resolutionLabel}
          hint={escalating ? TEXT.summaryHint : undefined}
          error={error}
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </ConfirmDialog>
    </Card>
  );
}

/** One ticket from the institution's inbox with reply, escalation and resolution. */
export function TicketScreen({ ticketId, links }: TicketScreenProps) {
  const ticket = useTenantTicket(ticketId);

  return (
    <QueryView query={ticket} loading={<SkeletonDetail />}>
      {(item) => {
        const owner = item.owner === 'institution' ? SUPPORT_INBOX_TEXT.ownerInstitution : SUPPORT_INBOX_TEXT.ownerPlatform;
        return (
          <div className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={[{ label: SUPPORT_INBOX_TEXT.title, to: links.support }, { label: item.reference }]}
              eyebrow={item.reference}
              title={item.title}
              description={TEXT.subtitle(TICKET_CATEGORY_LABELS[item.category], owner)}
              actions={<TicketStatusBadge status={item.status} />}
            />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <div className="stagger flex min-w-0 flex-col gap-4">
                <Conversation ticket={item} />
                <div key={`${item.status}-${item.owner}`} className="animate-rise">
                  <Actions ticket={item} />
                </div>
              </div>
              <div className="stagger flex min-w-0 flex-col gap-4">
                <Card>
                  <CardHeader title={TEXT.detailsTitle} />
                  <DescriptionList
                    items={[
                      { label: TEXT.fields.reporter, value: SUPPORT_INBOX_TEXT.reportedBy(item.reportedBy, item.reportedByRole) },
                      { label: TEXT.fields.module, value: item.module },
                      { label: TEXT.fields.caseRef, value: item.caseRef ?? '—' },
                      { label: TEXT.fields.created, value: formatDateTime(item.createdAt) },
                      { label: TEXT.fields.owner, value: owner },
                    ]}
                  />
                </Card>
                <AccessCard ticket={item} links={links} />
                <Link to={links.supportAccess} className="inline-flex items-center gap-1 type-label text-primary hover:underline">
                  {SUPPORT_INBOX_TEXT.accessLink}
                </Link>
              </div>
            </div>
          </div>
        );
      }}
    </QueryView>
  );
}
