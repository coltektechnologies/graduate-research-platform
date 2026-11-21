import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, buttonClasses, EmptyState, Input, PageHeader, Panel, QueryView, StatusBadge, Textarea } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { cn } from '@/shared/utils/cn';
import { formatDate, formatDateRange, toDateInputValue } from '@/shared/utils/format';
import { extendPilot } from '@/features/platform/platform-admin/api/institutionsApi';
import { platformNow } from '@/features/platform/platform-admin/api/security';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import { DECISION_TEXT, PILOT_TEXT } from '@/features/platform/platform-admin/content/institutions';
import { useInstitution } from '@/features/platform/platform-admin/hooks';
import type { InstitutionView, LinksProps } from '@/features/platform/platform-admin/types';
import { ConflictDialog } from '../common/ConflictDialog';
import { DetailSkeleton } from '../common/DetailSkeleton';
import { useConflict } from '../common/useConflict';

const TEXT = DECISION_TEXT;
const DAY_MS = 86_400_000;
const DEFAULT_EXTENSION_DAYS = 14;

export interface PilotDecisionScreenProps extends LinksProps {
  institutionId: string;
}

const optionCard = 'flex flex-col gap-3 rounded-md border p-5 transition-[transform,box-shadow] duration-200 ease-standard hover:-translate-y-0.5 hover:shadow-md';

function DecisionOptions({ institution, links }: { institution: InstitutionView } & LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const extend = useMutation(extendPilot);
  const { conflict, capture, clear } = useConflict();
  const today = toDateInputValue(platformNow());
  const [newEnd, setNewEnd] = useState(() => toDateInputValue(new Date(platformNow().getTime() + DEFAULT_EXTENSION_DAYS * DAY_MS)));
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<{ date?: string; reason?: string }>({});

  const submit = async (version: number) => {
    const next = { date: newEnd <= today ? TEXT.extend.errors.date : undefined, reason: reason.trim() ? undefined : TEXT.extend.errors.reason };
    setErrors(next);
    if (next.date || next.reason) return;
    try {
      await extend.mutate(user, institution.id, { newEnd, reason }, version);
      clear();
      toast.success(TEXT.extend.done(formatDate(newEnd)));
      void navigate(links.pilot(institution.id));
    } catch (error) {
      if (!capture(error)) throw error;
    }
  };

  return (
    <>
      <div className="stagger grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className={cn(optionCard, 'border-success/25 bg-success-soft')}>
          <p className="type-card-heading text-success">{TEXT.convert.title}</p>
          <p className="flex-1 type-caption text-fg-muted">{TEXT.convert.text}</p>
          <Button size="sm" onClick={() => void navigate(links.convertPilot(institution.id))}>
            {TEXT.convert.action}
          </Button>
        </div>
        <div className={cn(optionCard, 'border-info/25 bg-info-soft')}>
          <p className="type-card-heading text-info">{TEXT.extend.title}</p>
          <p className="type-caption text-fg-muted">{TEXT.extend.text}</p>
          <Input type="date" size="md" label={TEXT.extend.date} value={newEnd} min={today} error={errors.date} onChange={(e) => setNewEnd(e.target.value)} />
          <Textarea rows={2} label={TEXT.extend.reason} placeholder={TEXT.extend.reasonPlaceholder} value={reason} error={errors.reason} onChange={(e) => setReason(e.target.value)} />
          <Button size="sm" variant="secondary" loading={extend.pending} onClick={() => void submit(institution.version)}>
            {TEXT.extend.action}
          </Button>
        </div>
        <div className={cn(optionCard, 'border-warning/25 bg-warning-soft')}>
          <p className="type-card-heading text-warning">{TEXT.end.title}</p>
          <p className="flex-1 type-caption text-fg-muted">{TEXT.end.text}</p>
          <Link to={links.closure(institution.id)} className={buttonClasses({ variant: 'danger', size: 'sm' })}>
            {TEXT.end.action}
          </Link>
        </div>
      </div>
      <ConflictDialog conflict={conflict} onReview={clear} onRetry={() => void submit(institution.version)} retrying={extend.pending} />
    </>
  );
}

/** Explicit Convert, Extend or End decision for a pilot. */
export function PilotDecisionScreen({ institutionId, links }: PilotDecisionScreenProps) {
  const institution = useInstitution(institutionId);

  return (
    <QueryView query={institution} loading={<DetailSkeleton />}>
      {(item) => {
        const pilot = item.pilot;
        const expired = item.pilotTiming === 'expired';
        return (
          <div className="flex flex-col gap-5">
            <PageHeader
              breadcrumbs={[
                { label: COMMON_TEXT.institutions, to: links.institutions },
                { label: item.shortName, to: links.institution(item.id) },
                { label: PILOT_TEXT.title(item.shortName), to: links.pilot(item.id) },
                { label: TEXT.title },
              ]}
              title={TEXT.title}
              description={pilot ? TEXT.description(formatDate(pilot.end)) : undefined}
              actions={expired ? <StatusBadge tone="danger">{TEXT.badge}</StatusBadge> : undefined}
            />
            {item.lifecycle === 'pilot' && pilot ? (
              <>
                <Panel tone={expired ? 'danger' : 'info'} title={item.name} className="animate-rise">
                  {TEXT.windowSummary(formatDateRange(pilot.start, pilot.originalEnd))}
                </Panel>
                <DecisionOptions institution={item} links={links} />
                <Panel size="sm" title={TEXT.noAutoTitle}>
                  {TEXT.noAutoText}
                </Panel>
              </>
            ) : (
              <EmptyState icon="calendar" title={PILOT_TEXT.notPilot} />
            )}
          </div>
        );
      }}
    </QueryView>
  );
}
