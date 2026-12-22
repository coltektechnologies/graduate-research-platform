import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AccessStatusBadge, TICKET_AREA_LABELS, TICKET_PRIORITY_LABELS, TicketStatusBadge } from '@/shared/components/platform';
import {
  Button,
  buttonClasses,
  Card,
  CardHeader,
  ConfirmDialog,
  DescriptionList,
  Input,
  PageHeader,
  Panel,
  QueryView,
  SkeletonDetail,
  Textarea,
  Timeline,
} from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDateTime, formatTime } from '@/shared/utils/format';
import { isTicketOpen } from '@/shared/utils/platform';
import { addInvestigationNote, canAssignTickets, closeTicket, resolveTicket, takeTicket } from '@/features/platform/platform-support/api/supportApi';
import { PS_COMMON, QUEUE_TEXT, TICKET_TEXT } from '@/features/platform/platform-support/content';
import { useTicket } from '@/features/platform/platform-support/hooks';
import type { LinksProps, SupportTicketView } from '@/features/platform/platform-support/types';

const TEXT = TICKET_TEXT;

export interface TicketScreenProps extends LinksProps {
  ticketId: string;
}

function TakeAction({ ticket }: { ticket: SupportTicketView }) {
  const user = useCurrentUser();
  const toast = useToast();
  const take = useMutation(takeTicket);
  const [confirming, setConfirming] = useState(false);

  if (!canAssignTickets || ticket.assignee === user.name || !isTicketOpen(ticket)) return null;

  const run = async () => {
    await take.mutate(user, ticket.id);
    toast.success(TEXT.taken);
    setConfirming(false);
  };

  return (
    <>
      <Button variant="secondary" size="sm" leftIcon="userCheck" loading={take.pending && !confirming} onClick={() => (ticket.assignee ? setConfirming(true) : void run())}>
        {TEXT.take}
      </Button>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void run()}
        pending={take.pending}
        tone="info"
        icon="userCheck"
        title={TEXT.takeTitle}
        description={TEXT.takeText(ticket.assignee ?? '')}
        confirmLabel={TEXT.takeConfirm}
        cancelLabel={PS_COMMON.cancel}
      />
    </>
  );
}

function Investigation({ ticket }: { ticket: SupportTicketView }) {
  const user = useCurrentUser();
  const toast = useToast();
  const add = useMutation(addInvestigationNote);
  const [note, setNote] = useState('');

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!note.trim()) return;
    await add.mutate(user, ticket.id, note.trim());
    setNote('');
    toast.success(TEXT.noteAdded);
  };

  return (
    <Card className="flex flex-col gap-4">
      <CardHeader className="mb-0" title={TEXT.investigationTitle} />
      {ticket.investigation.length > 0 ? (
        <Timeline
          items={ticket.investigation.map((entry, index) => ({
            id: entry.id,
            time: formatTime(entry.at),
            title: entry.text,
            tone: index === ticket.investigation.length - 1 ? ('info' as const) : ('neutral' as const),
          }))}
        />
      ) : (
        <p className="type-caption text-fg-muted">{TEXT.noInvestigation}</p>
      )}
      {isTicketOpen(ticket) && (
        <form onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-2 sm:flex-row">
          <Input aria-label={TEXT.noteLabel} placeholder={canAssignTickets ? TEXT.notePlaceholder : TEXT.sharedNotePlaceholder} size="md" value={note} onChange={(e) => setNote(e.target.value)} containerClassName="flex-1" />
          <Button type="submit" loading={add.pending} disabled={!note.trim()}>
            {TEXT.addNote}
          </Button>
        </form>
      )}
    </Card>
  );
}

function AccessCard({ ticket, links }: { ticket: SupportTicketView } & LinksProps) {
  const live = ticket.access.find((request) => request.status === 'active' || request.status === 'pending');

  return (
    <Card className={live?.status === 'active' ? 'flex flex-col gap-3 border-success/20 bg-success-soft' : 'flex flex-col gap-3'}>
      <CardHeader className="mb-0" title={TEXT.accessTitle} />
      {ticket.access.length === 0 ? (
        <div className="flex flex-col gap-1">
          <p className="type-label text-fg">{TEXT.accessNone}</p>
          <p className="type-caption text-fg-muted">{TEXT.accessNoneText}</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {ticket.access.map((request) => (
            <li key={request.id}>
              <Link
                to={request.status === 'active' ? links.session(request.id) : links.accessStatus(request.id)}
                className="flex items-center justify-between gap-3 rounded-sm border border-border bg-surface p-3 transition-[border-color,transform] duration-150 hover:-translate-y-px hover:border-border-strong"
              >
                <div className="flex min-w-0 flex-col">
                  <span className="type-label text-fg">{request.reference}</span>
                  <span className="truncate type-caption text-fg-muted">{request.scope}</span>
                </div>
                <AccessStatusBadge status={request.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {!live && isTicketOpen(ticket) && (
        <Link to={links.requestAccess(ticket.id)} className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-fit' })}>
          {TEXT.requestAccess}
        </Link>
      )}
    </Card>
  );
}

function ResolveAction({ ticket }: { ticket: SupportTicketView }) {
  const user = useCurrentUser();
  const toast = useToast();
  const resolve = useMutation(resolveTicket);
  const close = useMutation(closeTicket);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const blocked = ticket.access.some((request) => request.status === 'active');

  if (!isTicketOpen(ticket)) {
    const resolved = ticket.status === 'resolved';
    return (
      <Panel
        tone={resolved ? 'success' : 'neutral'}
        icon
        title={resolved ? TEXT.resolvedTitle : TEXT.closedTitle}
        className="animate-rise"
        actions={
          resolved && canAssignTickets ? (
            <Button
              size="sm"
              variant="secondary"
              loading={close.pending}
              onClick={() =>
                void close.mutate(user, ticket.id).then(() => {
                  toast.success(TEXT.closed);
                })
              }
            >
              {TEXT.close}
            </Button>
          ) : undefined
        }
      >
        {ticket.resolutionNote}
      </Panel>
    );
  }

  const confirm = async () => {
    if (!note.trim()) {
      setError(TEXT.resolutionRequired);
      return;
    }
    await resolve.mutate(user, ticket.id, note.trim());
    toast.success(TEXT.resolved);
    setOpen(false);
  };

  return (
    <div className="flex flex-col items-end gap-2">
      {blocked && <p className="type-caption text-warning">{TEXT.resolveBlocked}</p>}
      <Button leftIcon="check" disabled={blocked} onClick={() => setOpen(true)}>
        {TEXT.resolve}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => void confirm()}
        pending={resolve.pending}
        tone="success"
        icon="check"
        title={TEXT.resolveTitle}
        description={TEXT.resolveText}
        confirmLabel={TEXT.resolve}
        cancelLabel={PS_COMMON.cancel}
      >
        <Textarea label={TEXT.resolutionLabel} rows={3} value={note} error={error} onChange={(e) => setNote(e.target.value)} />
      </ConfirmDialog>
    </div>
  );
}

/** One technical ticket with ownership, investigation, access and resolution. */
export function TicketScreen({ ticketId, links }: TicketScreenProps) {
  const ticket = useTicket(ticketId);

  return (
    <QueryView query={ticket} loading={<SkeletonDetail />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: QUEUE_TEXT.title, to: links.queue }, { label: item.reference }]}
            eyebrow={item.reference}
            title={item.title}
            description={TEXT.subtitle(item.institutionName, item.module)}
            actions={
              <>
                <TakeAction ticket={item} />
                <TicketStatusBadge status={item.status} />
              </>
            }
          />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div className="stagger flex min-w-0 flex-col gap-4">
              <Card className="flex flex-col gap-3">
                <CardHeader className="mb-0" title={TEXT.summaryTitle} />
                <p className="type-body text-fg">{item.escalationSummary ?? TEXT.noSummary}</p>
                <p className="type-caption text-info">{TEXT.contentNotice}</p>
              </Card>
              <Investigation ticket={item} />
              <div key={item.status}>
                <ResolveAction ticket={item} />
              </div>
            </div>
            <div className="stagger flex min-w-0 flex-col gap-4">
              <Card>
                <DescriptionList
                  items={[
                    { label: TEXT.fields.institution, value: item.institutionShortName },
                    { label: TEXT.fields.priority, value: TICKET_PRIORITY_LABELS[item.priority] },
                    { label: TEXT.fields.reporter, value: `${item.reportedBy} · ${item.reportedByRole}` },
                    { label: TEXT.fields.area, value: TICKET_AREA_LABELS[item.area] },
                    { label: TEXT.fields.caseRef, value: item.caseRef ?? '—' },
                    { label: TEXT.fields.assignee, value: item.assignee ?? PS_COMMON.unassigned },
                    { label: TEXT.fields.created, value: formatDateTime(item.createdAt) },
                  ]}
                />
              </Card>
              <AccessCard ticket={item} links={links} />
            </div>
          </div>
        </div>
      )}
    </QueryView>
  );
}
