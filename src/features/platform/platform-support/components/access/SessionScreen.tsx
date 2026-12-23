import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AccessStatusBadge, SessionCountdown } from '@/shared/components/platform';
import { Button, Card, CardHeader, ConfirmDialog, DescriptionList, PageHeader, Panel, QueryView, SkeletonDetail, Textarea, Timeline } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useSecondsLeft } from '@/shared/hooks/useSecondsLeft';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDateTime, formatTime } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { endSession, expireSession, logSessionAction, readSessionMessage, supportClock } from '@/features/platform/platform-support/api/supportApi';
import { PS_COMMON, QUEUE_TEXT, SESSION_TEXT } from '@/features/platform/platform-support/content';
import { useAccessRequest } from '@/features/platform/platform-support/hooks';
import type { LinksProps, SupportAccessView } from '@/features/platform/platform-support/types';
import { APP_CONFIG } from '@/shared/config/app';

const TEXT = SESSION_TEXT;
const LOW_TIME_SECONDS = 300;

export interface SessionScreenProps extends LinksProps {
  requestId: string;
}

function Diagnostics({ session }: { session: SupportAccessView }) {
  const user = useCurrentUser();
  const toast = useToast();
  const log = useMutation(logSessionAction);
  const [running, setRunning] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  // On the backend a session grants one message to read, so the tools become one read action.
  const tools: readonly string[] = APP_CONFIG.useMocks ? TEXT.tools : [TEXT.readMessage];

  const run = async (action: string) => {
    setRunning(action);
    if (APP_CONFIG.useMocks) {
      await log.mutate(user, session.id, action);
      toast.info(TEXT.toolDone(action));
    } else {
      setMessage((await readSessionMessage(session.id)) ?? TEXT.noMessage);
    }
    setRunning(null);
  };

  return (
    <Card className="flex flex-col gap-3">
      <CardHeader className="mb-0" title={TEXT.toolsTitle} description={TEXT.attributed} />
      <div className="stagger flex flex-wrap gap-2">
        {tools.map((action, index) => (
          <Button key={action} style={staggerStyle(index)} variant="secondary" size="sm" loading={running === action} disabled={running !== null} onClick={() => void run(action)}>
            {action}
          </Button>
        ))}
      </div>
      {message && (
        <Panel tone="info" title={TEXT.messageTitle} className="animate-rise">
          <p className="whitespace-pre-line">{message}</p>
        </Panel>
      )}
    </Card>
  );
}

function EndEarly({ session }: { session: SupportAccessView }) {
  const user = useCurrentUser();
  const toast = useToast();
  const end = useMutation(endSession);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');

  const confirm = async () => {
    await end.mutate(user, session.id, note.trim());
    toast.success(TEXT.ended);
    setOpen(false);
  };

  return (
    <>
      <Button variant="danger" leftIcon="power" onClick={() => setOpen(true)}>
        {TEXT.endEarly}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => void confirm()}
        pending={end.pending}
        tone="danger"
        icon="power"
        title={TEXT.endTitle}
        description={TEXT.endText}
        summary={`${session.institutionShortName} · ${session.scope}`}
        confirmLabel={TEXT.endConfirm}
        confirmVariant="danger"
        cancelLabel={PS_COMMON.cancel}
      >
        <Textarea label={TEXT.noteLabel} placeholder={TEXT.notePlaceholder} rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
      </ConfirmDialog>
    </>
  );
}

function LiveSession({ session, links }: { session: SupportAccessView } & LinksProps) {
  const navigate = useNavigate();
  const [expired, setExpired] = useState(false);
  const seconds = useSecondsLeft(session.expiresAt, supportClock);

  const onExpire = () => {
    setExpired(true);
    void expireSession(session.id);
  };

  return (
    <>
      {seconds > 0 && seconds < LOW_TIME_SECONDS && (
        <Panel tone="warning" icon title={TEXT.lowTimeTitle} className="animate-rise">
          {TEXT.lowTimeText}
        </Panel>
      )}
      <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <SessionCountdown expiresAt={session.expiresAt} durationMinutes={session.durationMinutes} clock={supportClock} onExpire={onExpire} />
        <Diagnostics session={session} />
      </div>
      <div className="flex justify-end">
        <EndEarly session={session} />
      </div>
      <ConfirmDialog
        open={expired}
        onClose={() => setExpired(false)}
        onConfirm={() => void navigate(links.ticket(session.ticketId))}
        tone="neutral"
        icon="timer"
        title={TEXT.expiredTitle}
        description={TEXT.expiredText}
        confirmLabel={TEXT.expiredAction}
        hideCancel
      />
    </>
  );
}

/** Live scoped session: countdown, diagnostics, activity and early end. */
export function SessionScreen({ requestId, links }: SessionScreenProps) {
  const session = useAccessRequest(requestId);

  return (
    <QueryView query={session} loading={<SkeletonDetail />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: QUEUE_TEXT.title, to: links.queue }, { label: item.ticketReference, to: links.ticket(item.ticketId) }, { label: item.reference }]}
            title={TEXT.title}
            description={TEXT.subtitle(item.institutionName, item.reference)}
            actions={<AccessStatusBadge status={item.status} />}
          />
          {item.status === 'active' ? (
            <LiveSession session={item} links={links} />
          ) : (
            <Panel tone="neutral" icon title={TEXT.closedTitle} className="animate-rise">
              {item.endedAt ? formatDateTime(item.endedAt) : '—'}
            </Panel>
          )}
          <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title={TEXT.scopeTitle} />
              <DescriptionList
                items={[
                  { label: TEXT.fields.institution, value: item.institutionShortName },
                  { label: TEXT.fields.ticket, value: `${item.ticketReference} · ${item.ticketTitle}` },
                  { label: TEXT.fields.scope, value: item.scope },
                  { label: TEXT.fields.approvedBy, value: item.decidedBy ?? '—' },
                  { label: TEXT.fields.started, value: item.activatedAt ? formatTime(item.activatedAt) : '—' },
                  { label: TEXT.fields.expires, value: item.expiresAt ? formatTime(item.expiresAt) : '—' },
                ]}
              />
            </Card>
            <Card>
              <CardHeader title={TEXT.activityTitle} />
              <Timeline items={item.activity.map((entry) => ({ id: entry.id, time: formatTime(entry.at), title: entry.text, tone: 'info' as const }))} />
            </Card>
          </div>
        </div>
      )}
    </QueryView>
  );
}
