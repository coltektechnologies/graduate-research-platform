import { useState, type FormEvent } from 'react';
import { IncidentDetail, INCIDENT_STATE_LABELS, ServiceStateBadge } from '@/shared/components/platform';
import { Button, Dialog, PageHeader, Panel, QueryView, Select, Textarea } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { Incident, IncidentState } from '@/shared/types/platform';
import { addIncidentUpdate } from '@/features/platform/platform-admin/api/operationsApi';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import { INCIDENT_STATE_OPTIONS, INCIDENT_TEXT } from '@/features/platform/platform-admin/content/operations';
import { useIncident } from '@/features/platform/platform-admin/hooks';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { DetailSkeleton } from '../common/DetailSkeleton';

const TEXT = INCIDENT_TEXT;

export interface IncidentScreenProps extends LinksProps {
  incidentId: string;
}

function UpdateDialog({ incident, open, onClose }: { incident: Incident; open: boolean; onClose: () => void }) {
  const user = useCurrentUser();
  const toast = useToast();
  const update = useMutation(addIncidentUpdate);
  const [text, setText] = useState('');
  const [state, setState] = useState<IncidentState>(incident.state);
  const [error, setError] = useState<string>();

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim()) {
      setError(TEXT.required);
      return;
    }
    await update.mutate(user, incident.id, text.trim(), state);
    toast.success(state === 'resolved' ? TEXT.resolvedToast : TEXT.saved);
    setText('');
    setError(undefined);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={TEXT.dialogTitle}
      description={TEXT.dialogDescription}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={update.pending}>
            {COMMON_TEXT.cancel}
          </Button>
          <Button type="submit" form="incident-update" loading={update.pending}>
            {TEXT.save}
          </Button>
        </>
      }
    >
      <form id="incident-update" noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
        <Select
          label={TEXT.state}
          options={INCIDENT_STATE_OPTIONS.map((value) => ({ value, label: INCIDENT_STATE_LABELS[value] }))}
          value={state}
          onChange={(e) => setState(e.target.value as IncidentState)}
        />
        <Textarea label={TEXT.update} placeholder={TEXT.updatePlaceholder} value={text} error={error} onChange={(e) => setText(e.target.value)} />
      </form>
    </Dialog>
  );
}

/** One incident with its timeline and an option to post updates. */
export function IncidentScreen({ incidentId, links }: IncidentScreenProps) {
  const incident = useIncident(incidentId);
  const [updating, setUpdating] = useState(false);

  return (
    <QueryView query={incident} loading={<DetailSkeleton />}>
      {({ incident: item, service }) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[{ label: TEXT.breadcrumb, to: links.health }, { label: item.reference }]}
            title={service.name}
            description={TEXT.description}
            actions={<ServiceStateBadge state={service.state} />}
          />
          <IncidentDetail
            incident={item}
            footer={
              <Panel
                size="sm"
                className="animate-rise"
                actions={
                  item.state !== 'resolved' && (
                    <Button variant="secondary" size="sm" leftIcon="plus" onClick={() => setUpdating(true)}>
                      {TEXT.addUpdate}
                    </Button>
                  )
                }
              >
                {TEXT.operatorNote}
              </Panel>
            }
          />
          <UpdateDialog key={item.timeline.length} incident={item} open={updating} onClose={() => setUpdating(false)} />
        </div>
      )}
    </QueryView>
  );
}
