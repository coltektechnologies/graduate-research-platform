import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, ConfirmDialog, EmptyState, Input, PageHeader, Panel, QueryView, Select, StatusBadge } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { formatDate, toDateInputValue } from '@/shared/utils/format';
import { closeInstitution } from '@/features/platform/platform-admin/api/institutionsApi';
import { platformNow } from '@/features/platform/platform-admin/api/security';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import { CLOSURE_TEXT } from '@/features/platform/platform-admin/content/institutions';
import { useInstitution } from '@/features/platform/platform-admin/hooks';
import type { ClosureInput, InstitutionView, LinksProps } from '@/features/platform/platform-admin/types';
import { ConflictDialog } from '../common/ConflictDialog';
import { DetailSkeleton } from '../common/DetailSkeleton';
import { useConflict } from '../common/useConflict';
import { useSensitiveAction } from '../common/useSensitiveAction';

const TEXT = CLOSURE_TEXT;
const DAY_MS = 86_400_000;
const DEFAULT_NOTICE_DAYS = 20;
const toOptions = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

export interface ClosureScreenProps extends LinksProps {
  institutionId: string;
}

function ClosureForm({ institution, links }: { institution: InstitutionView } & LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const close = useMutation(closeInstitution);
  const sensitive = useSensitiveAction();
  const { conflict, capture, clear } = useConflict();
  const [values, setValues] = useState<ClosureInput>(() => ({
    effectiveDate: toDateInputValue(new Date(platformNow().getTime() + DEFAULT_NOTICE_DAYS * DAY_MS)),
    reason: institution.lifecycle === 'pilot' ? TEXT.reasonOptions[1] : TEXT.reasonOptions[0],
    retention: TEXT.retentionOptions[0],
    exportOption: TEXT.exportOptions[0],
  }));
  const [dateError, setDateError] = useState<string>();
  const [confirming, setConfirming] = useState(false);

  const submit = async (version: number) => {
    try {
      await close.mutate(user, institution.id, values, version);
      clear();
      toast.warning(TEXT.closed(institution.shortName), TEXT.closedDetail);
      void navigate(links.history(institution.id));
    } catch (error) {
      if (!capture(error)) throw error;
    }
  };

  const onReview = () => {
    if (!values.effectiveDate) {
      setDateError(TEXT.dateRequired);
      return;
    }
    setDateError(undefined);
    setConfirming(true);
  };

  return (
    <>
      <Panel tone="danger" title={TEXT.impactTitle} icon className="animate-rise">
        <div className="flex flex-col gap-2">
          <p>{TEXT.impactText}</p>
          <p className="type-caption">{TEXT.impactNote}</p>
        </div>
      </Panel>

      <Card padding="lg" className="grid animate-rise grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
        <Input type="date" label={TEXT.fields.date} value={values.effectiveDate} error={dateError} onChange={(e) => setValues({ ...values, effectiveDate: e.target.value })} />
        <Select label={TEXT.fields.reason} options={toOptions(TEXT.reasonOptions)} value={values.reason} onChange={(e) => setValues({ ...values, reason: e.target.value })} />
        <Select label={TEXT.fields.retention} options={toOptions(TEXT.retentionOptions)} value={values.retention} onChange={(e) => setValues({ ...values, retention: e.target.value })} />
        <Select label={TEXT.fields.export} options={toOptions(TEXT.exportOptions)} value={values.exportOption} onChange={(e) => setValues({ ...values, exportOption: e.target.value })} />
      </Card>

      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <Panel size="sm" className="flex-1">
          {TEXT.note}
        </Panel>
        <Button variant="danger" className="shrink-0" loading={close.pending} onClick={onReview}>
          {TEXT.review}
        </Button>
      </div>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          sensitive.run(() => void submit(institution.version));
        }}
        tone="danger"
        title={TEXT.confirm.title}
        description={TEXT.confirm.description}
        summary={
          <>
            <span>{TEXT.confirm.effective(formatDate(values.effectiveDate))}</span>
            <span>{TEXT.confirm.reason(values.reason)}</span>
            <span>{TEXT.confirm.retention(values.retention)}</span>
          </>
        }
        summaryTone="danger"
        confirmLabel={TEXT.confirm.action}
        confirmVariant="danger"
      />
      {sensitive.dialog}
      <ConflictDialog conflict={conflict} onReview={clear} onRetry={() => void submit(institution.version)} retrying={close.pending} />
    </>
  );
}

/** Close a tenant with explicit retention and export choices. */
export function ClosureScreen({ institutionId, links }: ClosureScreenProps) {
  const institution = useInstitution(institutionId);

  return (
    <QueryView query={institution} loading={<DetailSkeleton />}>
      {(item) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[
              { label: COMMON_TEXT.institutions, to: links.institutions },
              { label: item.shortName, to: links.institution(item.id) },
              { label: TEXT.title },
            ]}
            title={TEXT.title}
            description={TEXT.description}
            actions={<StatusBadge tone="danger">{TEXT.badge}</StatusBadge>}
          />
          {item.lifecycle === 'closed' ? <EmptyState icon="ban" title={TEXT.alreadyClosed} /> : <ClosureForm institution={item} links={links} />}
        </div>
      )}
    </QueryView>
  );
}
