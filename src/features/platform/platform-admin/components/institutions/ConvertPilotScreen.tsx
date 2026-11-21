import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { Button, Card, CardHeader, ConfirmDialog, EmptyState, Input, PageHeader, QueryView, StatusBadge } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDateRange, toDateInputValue } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { convertPilot } from '@/features/platform/platform-admin/api/institutionsApi';
import { platformNow } from '@/features/platform/platform-admin/api/security';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import { CONVERT_TEXT, PILOT_TEXT } from '@/features/platform/platform-admin/content/institutions';
import { useInstitution } from '@/features/platform/platform-admin/hooks';
import type { InstitutionView, LinksProps } from '@/features/platform/platform-admin/types';
import { ConflictDialog } from '../common/ConflictDialog';
import { DetailSkeleton } from '../common/DetailSkeleton';
import { useConflict } from '../common/useConflict';
import { useSensitiveAction } from '../common/useSensitiveAction';

const TEXT = CONVERT_TEXT;

export interface ConvertPilotScreenProps extends LinksProps {
  institutionId: string;
}

function ConvertForm({ institution, links }: { institution: InstitutionView } & LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const convert = useMutation(convertPilot);
  const sensitive = useSensitiveAction();
  const { conflict, capture, clear } = useConflict();
  const [effectiveDate, setEffectiveDate] = useState(() => toDateInputValue(platformNow()));
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const pilot = institution.pilot;
  const pilotWindow = pilot ? formatDateRange(pilot.start, pilot.originalEnd) : '';

  const submit = async (version: number) => {
    try {
      await convert.mutate(user, institution.id, { effectiveDate, note }, version);
      clear();
      toast.success(TEXT.done(institution.shortName), TEXT.doneDetail);
      void navigate(links.institution(institution.id));
    } catch (error) {
      if (!capture(error)) throw error;
    }
  };

  const onConfirm = () => {
    setConfirming(false);
    sensitive.run(() => void submit(institution.version));
  };

  const onReview = () => {
    if (!note.trim()) {
      setNoteError(TEXT.noteRequired);
      return;
    }
    setNoteError(undefined);
    setConfirming(true);
  };

  return (
    <>
      <Card padding="lg" className="flex animate-rise flex-col gap-2">
        <p className="type-section text-fg">{institution.name}</p>
        <p className="type-body text-fg-muted">{TEXT.current(pilotWindow)}</p>
        <p className="type-body text-fg-muted">{TEXT.preserved}</p>
      </Card>

      <Card padding="lg" className="flex animate-rise flex-col gap-4 border-info/20 bg-info-soft">
        <p className="type-card-heading text-info">{TEXT.notHappenTitle}</p>
        <ul className="stagger grid gap-3 sm:grid-cols-2">
          {TEXT.notHappen.map((item, index) => (
            <li key={item} style={staggerStyle(index)} className="flex items-center gap-2 rounded-sm bg-surface px-3 py-2.5 type-label text-fg">
              <Icon name="ban" size="sm" className="text-info" />
              {item}
            </li>
          ))}
        </ul>
      </Card>

      <Card padding="lg" className="animate-rise">
        <CardHeader title={TEXT.commercialTitle} />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <Input type="date" label={TEXT.effective} value={effectiveDate} onChange={(e) => setEffectiveDate(e.target.value)} />
          <Input label={TEXT.note} placeholder={TEXT.notePlaceholder} value={note} error={noteError} onChange={(e) => setNote(e.target.value)} />
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={onReview} loading={convert.pending}>
          {TEXT.submit}
        </Button>
      </div>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={onConfirm}
        tone="warning"
        title={TEXT.confirmTitle(institution.shortName)}
        description={TEXT.confirmDescription}
        summary={TEXT.confirmSummary.map((line) => (
          <span key={line}>{line}</span>
        ))}
        summaryTone="info"
        confirmLabel={TEXT.confirmAction}
      />
      {sensitive.dialog}
      <ConflictDialog conflict={conflict} onReview={clear} onRetry={() => void submit(institution.version)} retrying={convert.pending} />
    </>
  );
}

/** Change a pilot tenant to Active without migrating anything. */
export function ConvertPilotScreen({ institutionId, links }: ConvertPilotScreenProps) {
  const institution = useInstitution(institutionId);

  return (
    <QueryView query={institution} loading={<DetailSkeleton />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[
              { label: COMMON_TEXT.institutions, to: links.institutions },
              { label: item.shortName, to: links.institution(item.id) },
              { label: PILOT_TEXT.title(item.shortName), to: links.pilot(item.id) },
              { label: TEXT.title },
            ]}
            title={TEXT.title}
            description={TEXT.description}
            actions={<StatusBadge tone="success">{TEXT.badge}</StatusBadge>}
          />
          {item.lifecycle === 'pilot' && item.pilot ? (
            <ConvertForm institution={item} links={links} />
          ) : (
            <EmptyState icon="calendar" title={PILOT_TEXT.notPilot} />
          )}
        </div>
      )}
    </QueryView>
  );
}
