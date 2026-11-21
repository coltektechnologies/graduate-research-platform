import { useState } from 'react';
import { Button, Card, CardHeader, ConfirmDialog, EmptyState, PageHeader, Panel, QueryView, StatusBadge, Textarea, Timeline } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDate } from '@/shared/utils/format';
import { reactivateInstitution, suspendInstitution } from '@/features/platform/platform-admin/api/institutionsApi';
import { COMMON_TEXT, LIFECYCLE_LABELS } from '@/features/platform/platform-admin/content/common';
import { SUSPENSION_TEXT } from '@/features/platform/platform-admin/content/institutions';
import { useInstitution } from '@/features/platform/platform-admin/hooks';
import type { InstitutionView, LinksProps } from '@/features/platform/platform-admin/types';
import { LifecycleBadge } from '../common/badges';
import { ConflictDialog } from '../common/ConflictDialog';
import { DetailSkeleton } from '../common/DetailSkeleton';
import { useConflict } from '../common/useConflict';
import { useSensitiveAction } from '../common/useSensitiveAction';

const TEXT = SUSPENSION_TEXT;

export interface SuspensionScreenProps extends LinksProps {
  institutionId: string;
}

function SuspensionControls({ institution }: { institution: InstitutionView }) {
  const user = useCurrentUser();
  const toast = useToast();
  const suspend = useMutation(suspendInstitution);
  const reactivate = useMutation(reactivateInstitution);
  const sensitive = useSensitiveAction();
  const { conflict, capture, clear } = useConflict();
  const [note, setNote] = useState('');
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const suspended = institution.lifecycle === 'suspended';
  const pending = suspend.pending || reactivate.pending;

  const apply = async (version: number) => {
    try {
      if (suspended) {
        await reactivate.mutate(user, institution.id, note.trim(), version);
        toast.success(TEXT.reactivated(institution.shortName));
      } else {
        await suspend.mutate(user, institution.id, note.trim(), version);
        toast.warning(TEXT.suspended(institution.shortName));
      }
      setNote('');
      clear();
    } catch (caught) {
      if (!capture(caught)) throw caught;
    }
  };

  const onReview = () => {
    if (!note.trim()) {
      setError(TEXT.required);
      return;
    }
    setError(undefined);
    setConfirming(true);
  };

  const confirmCopy = suspended ? TEXT.confirmReactivate : TEXT.confirmSuspend;

  return (
    <>
      {suspended && institution.suspension && (
        <Panel tone="danger" title={institution.name} icon className="animate-rise">
          <div className="flex flex-col gap-1">
            <p className="type-body-medium text-fg">{TEXT.suspendedSummary(formatDate(institution.suspension.at), institution.suspension.reason)}</p>
            <p className="type-caption">{TEXT.effect}</p>
          </div>
        </Panel>
      )}

      <Card padding="lg" className="flex animate-rise flex-col gap-4">
        <CardHeader className="mb-0" title={suspended ? TEXT.reactivateTitle : TEXT.suspendTitle} description={suspended ? TEXT.reactivateText : TEXT.suspendText} />
        <div className="flex flex-col gap-3 md:flex-row md:items-start">
          <Textarea
            containerClassName="flex-1"
            rows={2}
            aria-label={suspended ? TEXT.resolution : TEXT.reason}
            placeholder={suspended ? TEXT.resolutionPlaceholder : TEXT.reasonPlaceholder}
            value={note}
            error={error}
            onChange={(e) => setNote(e.target.value)}
          />
          <Button variant={suspended ? 'primary' : 'danger'} className="md:mt-1" loading={pending} onClick={onReview}>
            {suspended ? TEXT.reactivate : TEXT.suspend}
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          sensitive.run(() => void apply(institution.version));
        }}
        tone={suspended ? 'info' : 'danger'}
        title={confirmCopy.title}
        description={confirmCopy.description}
        summary={TEXT.confirmSuspend.summary(institution.name, LIFECYCLE_LABELS[institution.lifecycle])}
        summaryTone={suspended ? 'info' : 'neutral'}
        confirmLabel={confirmCopy.action}
        confirmVariant={suspended ? 'primary' : 'danger'}
      />
      {sensitive.dialog}
      <ConflictDialog conflict={conflict} onReview={clear} onRetry={() => void apply(institution.version)} retrying={pending} />
    </>
  );
}

/** Suspend or reactivate institution access while keeping all tenant data. */
export function SuspensionScreen({ institutionId, links }: SuspensionScreenProps) {
  const institution = useInstitution(institutionId);

  return (
    <QueryView query={institution} loading={<DetailSkeleton />}>
      {(item) => {
        const history = item.history
          .filter((event) => /suspend|reactivat/i.test(event.title))
          .map((event) => ({
            id: event.id,
            time: formatDate(event.at),
            title: event.title,
            detail: `${event.actor} · ${event.note}`,
            tone: /suspend/i.test(event.title) ? ('danger' as const) : ('success' as const),
          }));

        return (
          <div className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={[
                { label: COMMON_TEXT.institutions, to: links.institutions },
                { label: item.shortName, to: links.institution(item.id) },
                { label: TEXT.title },
              ]}
              title={TEXT.title}
              description={TEXT.description}
              actions={item.lifecycle === 'suspended' ? <StatusBadge tone="danger" dot>{TEXT.suspendedBadge}</StatusBadge> : <LifecycleBadge lifecycle={item.lifecycle} />}
            />
            {item.lifecycle === 'closed' ? <EmptyState icon="ban" title={TEXT.closedNotice} /> : <SuspensionControls institution={item} />}
            <Card className="animate-rise">
              <CardHeader title={TEXT.historyTitle} />
              {history.length > 0 ? <Timeline items={history} /> : <p className="type-caption text-fg-muted">{TEXT.noHistory}</p>}
            </Card>
            <Panel size="sm">{TEXT.note}</Panel>
          </div>
        );
      }}
    </QueryView>
  );
}
