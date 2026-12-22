import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, ConfirmDialog, DescriptionList, Input, PageHeader, Panel, QueryView, Select, SkeletonDetail, Textarea } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { maxAccessMinutes, requestAccess } from '@/features/platform/platform-support/api/supportApi';
import { PS_COMMON, QUEUE_TEXT, REQUEST_ACCESS_TEXT } from '@/features/platform/platform-support/content';
import { useTicket } from '@/features/platform/platform-support/hooks';
import type { AccessRequestInput, LinksProps, SupportTicketView } from '@/features/platform/platform-support/types';
import { APP_CONFIG } from '@/shared/config/app';
import { ACCESS_SCOPE } from '@/features/platform/live/support';

const TEXT = REQUEST_ACCESS_TEXT;
type Field = keyof AccessRequestInput;
type Errors = Partial<Record<Field, string>>;
/** On the backend the scope is fixed to one ticket message, so only the reason and duration are asked for. */
const MOCK_ONLY = APP_CONFIG.useMocks;
const REQUIRED: Field[] = MOCK_ONLY ? ['module', 'caseRef', 'scope', 'reason'] : ['reason'];

export interface RequestAccessScreenProps extends LinksProps {
  ticketId: string;
}

function RequestForm({ ticket, links }: { ticket: SupportTicketView } & LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const send = useMutation(requestAccess);
  const max = maxAccessMinutes();
  const durations = TEXT.durationOptions.filter((minutes) => minutes <= max);
  const [input, setInput] = useState<AccessRequestInput>({
    module: ticket.module,
    caseRef: ticket.caseRef ?? '',
    scope: MOCK_ONLY ? TEXT.scopeOptions[0] : ACCESS_SCOPE,
    reason: '',
    durationMinutes: durations[0] ?? max,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [confirming, setConfirming] = useState(false);

  const set = <K extends Field>(field: K, value: AccessRequestInput[K]) => {
    setInput((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const review = () => {
    const next: Errors = {};
    REQUIRED.forEach((field) => {
      if (!String(input[field]).trim()) next[field] = TEXT.required;
    });
    setErrors(next);
    if (Object.keys(next).length === 0) setConfirming(true);
  };

  const submit = async () => {
    const request = await send.mutate(user, ticket.id, { ...input, reason: input.reason.trim(), caseRef: input.caseRef.trim() });
    toast.success(TEXT.sent);
    void navigate(links.accessStatus(request.id));
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card className="animate-rise flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {MOCK_ONLY && (
              <>
                <Input label={TEXT.fields.module} size="md" value={input.module} error={errors.module} onChange={(e) => set('module', e.target.value)} />
                <Input label={TEXT.fields.caseRef} size="md" value={input.caseRef} error={errors.caseRef} onChange={(e) => set('caseRef', e.target.value)} />
                <Select
                  label={TEXT.fields.scope}
                  size="md"
                  options={TEXT.scopeOptions.map((value) => ({ value, label: value }))}
                  value={input.scope}
                  onChange={(e) => set('scope', e.target.value)}
                />
              </>
            )}
            <Select
              label={TEXT.fields.duration}
              size="md"
              hint={TEXT.durationHint(PS_COMMON.minutes(max))}
              options={durations.map((minutes) => ({ value: String(minutes), label: PS_COMMON.minutes(minutes) }))}
              value={String(input.durationMinutes)}
              onChange={(e) => set('durationMinutes', Number(e.target.value))}
            />
          </div>
          <Textarea label={TEXT.fields.reason} placeholder={TEXT.reasonPlaceholder} rows={4} value={input.reason} error={errors.reason} onChange={(e) => set('reason', e.target.value)} />
        </Card>
        <div className="stagger flex flex-col gap-4">
          <Panel tone="warning" icon title={TEXT.boundaryTitle}>
            {TEXT.boundaryText}
          </Panel>
          <Card>
            <p className="mb-3 type-label text-fg">{TEXT.previewTitle}</p>
            <DescriptionList
              items={[
                { label: TEXT.fields.scope, value: input.scope },
                { label: TEXT.fields.duration, value: PS_COMMON.minutes(input.durationMinutes) },
                { label: TEXT.fields.caseRef, value: input.caseRef || '—' },
              ]}
            />
          </Card>
        </div>
      </div>
      <div className="flex justify-end">
        <Button leftIcon="send" onClick={review}>
          {TEXT.submit}
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void submit()}
        pending={send.pending}
        tone="info"
        icon="shield"
        title={TEXT.confirmTitle}
        description={TEXT.confirmText(ticket.institutionShortName)}
        summaryTone="info"
        summary={
          <ul className="flex flex-col gap-1">
            <li>{input.scope}</li>
            {MOCK_ONLY && <li>{`${input.module} · ${input.caseRef}`}</li>}
            <li>{PS_COMMON.minutes(input.durationMinutes)}</li>
          </ul>
        }
        confirmLabel={TEXT.confirm}
        cancelLabel={PS_COMMON.cancel}
      />
    </>
  );
}

/** Form for a scoped, time-boxed access request linked to a ticket. */
export function RequestAccessScreen({ ticketId, links }: RequestAccessScreenProps) {
  const ticket = useTicket(ticketId);

  return (
    <QueryView query={ticket} loading={<SkeletonDetail />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: QUEUE_TEXT.title, to: links.queue }, { label: item.reference, to: links.ticket(item.id) }, { label: TEXT.title }]}
            title={TEXT.title}
            description={`${item.institutionShortName} · ${item.title}`}
          />
          <RequestForm ticket={item} links={links} />
        </div>
      )}
    </QueryView>
  );
}
