import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { TICKET_CATEGORY_LABELS } from '@/shared/components/platform';
import { Button, Card, CardHeader, Input, PageHeader, Panel, QueryView, Select, SkeletonDetail, StatusBadge, Timeline } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDateTime, formatTime } from '@/shared/utils/format';
import { addInvestigationNote, assignTicket, listSupportOwners, type TicketView } from '@/features/platform/platform-admin/api/supportApi';
import { SUPPORT_TEXT, TICKET_TEXT } from '@/features/platform/platform-admin/content/support';
import { useTicket } from '@/features/platform/platform-admin/hooks';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { AccessStatusBadge, TicketStatusBadge } from '../common/badges';

const TEXT = TICKET_TEXT;

export interface TicketDetailScreenProps extends LinksProps {
  ticketId: string;
}

function AccessCard({ ticket, links }: { ticket: TicketView } & LinksProps) {
  const access = ticket.access;
  const active = access?.status === 'active';
  const pending = access?.status === 'pending';

  return (
    <Card className={active ? 'border-info/20 bg-info-soft' : undefined}>
      <CardHeader title={TEXT.accessTitle} />
      {access && (active || pending) ? (
        <div className="flex flex-col gap-3">
          <AccessStatusBadge status={access.status} label={active ? TEXT.accessActive : TEXT.accessPending} />
          <ul className="flex flex-col gap-1 type-caption text-fg-muted">
            <li>{TEXT.accessRequest(access.reference)}</li>
            {access.decidedBy && <li>{TEXT.accessApproved(access.decidedBy)}</li>}
            <li>{TEXT.accessScope(access.scope)}</li>
            {access.expiresAt && <li>{TEXT.accessExpires(`${formatTime(access.expiresAt)} GMT`)}</li>}
          </ul>
          <Link to={links.supportAccess} className="inline-flex w-fit items-center gap-1 type-label text-primary hover:underline">
            {TEXT.openAccess}
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <StatusBadge tone="neutral">{TEXT.accessNone}</StatusBadge>
          <p className="type-caption text-fg-muted">{TEXT.accessNoneText}</p>
        </div>
      )}
    </Card>
  );
}

function Investigation({ ticket }: { ticket: TicketView }) {
  const user = useCurrentUser();
  const toast = useToast();
  const add = useMutation(addInvestigationNote);
  const [note, setNote] = useState('');

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!note.trim()) return;
    await add.mutate(user, ticket.id, note.trim());
    setNote('');
    toast.success(TEXT.sent);
  };

  return (
    <Card className="flex flex-col gap-4">
      <CardHeader className="mb-0" title={TEXT.investigationTitle} />
      {ticket.investigation.length > 0 ? (
        <Timeline items={ticket.investigation.map((entry) => ({ id: entry.id, time: formatTime(entry.at), title: entry.text, tone: 'info' as const }))} />
      ) : (
        <p className="type-caption text-fg-muted">{TEXT.noInvestigation}</p>
      )}
      <form onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-2 sm:flex-row">
        <Input aria-label={TEXT.updateLabel} placeholder={TEXT.updatePlaceholder} size="md" value={note} onChange={(e) => setNote(e.target.value)} containerClassName="flex-1" />
        <Button type="submit" loading={add.pending} disabled={!note.trim()}>
          {TEXT.send}
        </Button>
      </form>
    </Card>
  );
}

function Assignment({ ticket }: { ticket: TicketView }) {
  const user = useCurrentUser();
  const toast = useToast();
  const assign = useMutation(assignTicket);
  const owners = listSupportOwners();
  const [owner, setOwner] = useState(ticket.assignee ?? owners[0] ?? '');

  if (owners.length === 0) return null;

  const onAssign = async () => {
    await assign.mutate(user, ticket.id, owner);
    toast.success(TEXT.assigned(owner));
  };

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
      <Select
        label={TEXT.assignee}
        size="md"
        containerClassName="flex-1"
        options={owners.map((name) => ({ value: name, label: name }))}
        placeholder={SUPPORT_TEXT.unassigned}
        value={owner}
        onChange={(e) => setOwner(e.target.value)}
      />
      <Button variant="secondary" loading={assign.pending} disabled={!owner || owner === ticket.assignee} onClick={() => void onAssign()}>
        {TEXT.assign}
      </Button>
    </div>
  );
}

/** Platform-level view of one technical ticket. */
export function TicketDetailScreen({ ticketId, links }: TicketDetailScreenProps) {
  const ticket = useTicket(ticketId);

  return (
    <QueryView query={ticket} loading={<SkeletonDetail />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: SUPPORT_TEXT.title, to: links.support }, { label: item.reference }]}
            title={item.title}
            description={TEXT.subtitle(item.institutionShortName, TICKET_CATEGORY_LABELS[item.category], item.owner === 'platform' ? TEXT.ownerPlatform : TEXT.ownerInstitution)}
            actions={<TicketStatusBadge status={item.status} />}
          />
          <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Card className="flex flex-col gap-4">
              <CardHeader className="mb-0" title={TEXT.contextTitle} />
              <ul className="flex flex-col gap-2 type-body text-fg">
                <li>{TEXT.reportedBy(item.reportedBy, item.reportedByRole)}</li>
                <li>{TEXT.symptom(item.summary)}</li>
                <li className="type-caption text-fg-muted">{TEXT.tenant(item.institutionShortName, item.caseRef)}</li>
                <li className="type-caption text-fg-muted">{formatDateTime(item.createdAt)}</li>
              </ul>
              {item.escalationSummary && (
                <Panel size="sm" title={TEXT.escalation}>
                  {item.escalationSummary}
                </Panel>
              )}
              <p className="type-caption text-info">{TEXT.noContent}</p>
              <Assignment ticket={item} />
            </Card>
            <AccessCard ticket={item} links={links} />
          </div>
          <div className="animate-rise">
            <Investigation ticket={item} />
          </div>
        </div>
      )}
    </QueryView>
  );
}
