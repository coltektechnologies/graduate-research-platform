import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, CardHeader, ConfirmDialog, PageHeader, Panel, QueryView, SkeletonDetail, StatusBadge, Textarea, ValueCompare } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDate } from '@/shared/utils/format';
import { decideProfileChange } from '@/features/platform/institution-admin/api/usersApi';
import { PROFILE_CHANGE_TEXT, PROFILE_CHANGES_TEXT, USERS_TEXT } from '@/features/platform/institution-admin/content/users';
import { useProfileChange } from '@/features/platform/institution-admin/hooks';
import type { LinksProps, ProfileChangeView } from '@/features/platform/institution-admin/types';

const TEXT = PROFILE_CHANGE_TEXT;
const STATUS_TONES = { pending: 'warning', approved: 'success', rejected: 'danger' } as const;

export interface ProfileChangeScreenProps extends LinksProps {
  requestId: string;
}

function Decision({ request, links }: { request: ProfileChangeView } & LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const decide = useMutation(decideProfileChange);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const [deciding, setDeciding] = useState<'approve' | 'reject' | null>(null);

  const run = async (approve: boolean) => {
    if (!note.trim()) {
      setError(TEXT.noteRequired);
      setConfirming(false);
      return;
    }
    setDeciding(approve ? 'approve' : 'reject');
    try {
      await decide.mutate(user, request.id, approve, note.trim());
      setConfirming(false);
      if (approve) toast.success(TEXT.approved(request.reference));
      else toast.warning(TEXT.rejected(request.reference));
      void navigate(links.profileChanges);
    } finally {
      setDeciding(null);
    }
  };

  return (
    <>
      <Card padding="lg" className="flex animate-rise flex-col gap-4">
        <CardHeader className="mb-0" title={TEXT.decisionTitle} />
        <Textarea label={TEXT.decisionNote} placeholder={TEXT.decisionPlaceholder} hint={TEXT.decisionHint} value={note} error={error} onChange={(e) => setNote(e.target.value)} />
      </Card>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="danger" loading={deciding === 'reject'} disabled={deciding !== null} onClick={() => void run(false)}>
          {TEXT.reject}
        </Button>
        <Button
          onClick={() => {
            if (!note.trim()) {
              setError(TEXT.noteRequired);
              return;
            }
            setError(undefined);
            setConfirming(true);
          }}
          disabled={deciding !== null}
        >
          {TEXT.approve}
        </Button>
      </div>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={TEXT.confirmTitle}
        description={TEXT.confirmDescription(request.fieldLabel)}
        summary={TEXT.confirmSummary(request.currentValue, request.requestedValue).map((line) => (
          <span key={line}>{line}</span>
        ))}
        actions={
          <>
            <Button variant="danger" loading={deciding === 'reject'} disabled={deciding !== null} onClick={() => void run(false)}>
              {TEXT.reject}
            </Button>
            <Button loading={deciding === 'approve'} disabled={deciding !== null} onClick={() => void run(true)}>
              {TEXT.approve}
            </Button>
          </>
        }
      />
    </>
  );
}

/** Compare current and requested values and record a decision. */
export function ProfileChangeScreen({ requestId, links }: ProfileChangeScreenProps) {
  const request = useProfileChange(requestId);

  return (
    <QueryView query={request} loading={<SkeletonDetail />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: USERS_TEXT.title, to: links.users }, { label: PROFILE_CHANGES_TEXT.title, to: links.profileChanges }, { label: item.reference }]}
            title={TEXT.title}
            description={TEXT.subtitle(item.userName)}
            actions={<StatusBadge tone={STATUS_TONES[item.status]}>{PROFILE_CHANGES_TEXT.filters[item.status]}</StatusBadge>}
          />
          <Card padding="lg" className="flex animate-rise flex-col gap-4">
            <CardHeader className="mb-0" title={TEXT.field(item.fieldLabel)} />
            <ValueCompare currentLabel={TEXT.current} currentValue={item.currentValue} nextLabel={TEXT.requested} nextValue={item.requestedValue} />
            <p className="type-caption text-fg-muted">{TEXT.submitted(formatDate(item.submittedAt), item.supportingNote)}</p>
            <Panel size="sm" title={TEXT.reason}>
              {item.reason}
            </Panel>
          </Card>
          {item.status === 'pending' ? (
            <Decision request={item} links={links} />
          ) : (
            <Panel tone={item.status === 'approved' ? 'success' : 'danger'} icon title={TEXT.decided(PROFILE_CHANGES_TEXT.filters[item.status], item.decidedBy ?? '—', item.decidedAt ? formatDate(item.decidedAt) : '—')}>
              {item.decisionNote}
            </Panel>
          )}
        </div>
      )}
    </QueryView>
  );
}
