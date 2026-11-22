import { useState, type FormEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { TICKET_CATEGORY_LABELS } from '@/shared/components/platform';
import { Avatar, Button, Card, CardHeader, DescriptionList, PageHeader, Panel, QueryView, SkeletonDetail, StepList, Textarea } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { cn } from '@/shared/utils/cn';
import { formatDateTime } from '@/shared/utils/format';
import { isTicketOpen } from '@/shared/utils/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { replyToRequest } from '@/features/platform/help-support/api/helpApi';
import { HELP_COMMON, REQUEST_TEXT, REQUESTS_TEXT, ROUTE_LABELS } from '@/features/platform/help-support/content';
import { useMyRequest } from '@/features/platform/help-support/hooks';
import type { HelpRequest, LinksProps } from '@/features/platform/help-support/types';
import { RequestStatusBadge } from './RequestStatusBadge';

const TEXT = REQUEST_TEXT;

export interface RequestScreenProps extends LinksProps {
  requestId: string;
}

const progressFor = (request: HelpRequest) => [
  { id: 'sent', title: TEXT.progress.sent, description: formatDateTime(request.createdAt), done: true },
  {
    id: 'received',
    title: TEXT.progress.received,
    done: request.assignee !== null || request.status === 'in_progress' || !isTicketOpen(request) || request.messages.some((message) => message.author !== request.reportedBy),
  },
  { id: 'resolved', title: TEXT.progress.resolved, done: !isTicketOpen(request) },
];

function Conversation({ request }: { request: HelpRequest }) {
  const user = useCurrentUser();
  const toast = useToast();
  const reply = useMutation(replyToRequest);
  const [body, setBody] = useState('');

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!body.trim()) return;
    await reply.mutate(user, request.id, body.trim());
    setBody('');
    toast.success(TEXT.sent);
  };

  return (
    <Card className="flex flex-col gap-4 self-start">
      <CardHeader className="mb-0" title={TEXT.conversationTitle} />
      <ol className="stagger flex flex-col gap-3">
        {request.messages.map((message, index) => {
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
      <form onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-2">
        <Textarea aria-label={TEXT.replyLabel} placeholder={TEXT.replyPlaceholder} rows={3} value={body} onChange={(e) => setBody(e.target.value)} />
        <div className="flex justify-end">
          <Button type="submit" leftIcon="send" loading={reply.pending} disabled={!body.trim()}>
            {TEXT.send}
          </Button>
        </div>
      </form>
    </Card>
  );
}

/** One request with its progress, conversation and routing. */
export function RequestScreen({ requestId, links }: RequestScreenProps) {
  const request = useMyRequest(requestId);
  const location = useLocation();
  const created = (location.state as { created?: boolean } | null)?.created === true;

  return (
    <QueryView query={request} loading={<SkeletonDetail />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: HELP_COMMON.title, to: links.home }, { label: REQUESTS_TEXT.title, to: links.requests }, { label: item.reference }]}
            eyebrow={item.reference}
            title={item.title}
            description={TEXT.routedTo(ROUTE_LABELS[item.route])}
            actions={<RequestStatusBadge status={item.status} />}
          />
          {created && (
            <Panel tone="success" icon title={TEXT.createdTitle} className="animate-pop-in">
              {TEXT.createdText}
            </Panel>
          )}
          {!isTicketOpen(item) && item.resolutionNote && (
            <Panel tone="success" icon title={TEXT.resolvedTitle} className="animate-rise">
              {item.resolutionNote}
            </Panel>
          )}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <Conversation request={item} />
            <div className="stagger flex min-w-0 flex-col gap-4">
              <Card>
                <CardHeader title={TEXT.progressTitle} />
                <StepList steps={progressFor(item)} />
              </Card>
              <Card>
                <CardHeader title={TEXT.detailsTitle} />
                <DescriptionList
                  columns={1}
                  items={[
                    { label: TEXT.fields.category, value: TICKET_CATEGORY_LABELS[item.category] },
                    { label: TEXT.fields.module, value: item.module },
                    { label: TEXT.fields.caseRef, value: item.caseRef ?? '—' },
                    { label: TEXT.fields.created, value: formatDateTime(item.createdAt) },
                  ]}
                />
              </Card>
            </div>
          </div>
        </div>
      )}
    </QueryView>
  );
}
