import { useState } from 'react';
import { Button, Card, CardHeader, ConfirmDialog, ConflictDialog, Input, Select, Textarea } from '@/shared/components/ui';
import { useConflict } from '@/shared/hooks/useConflict';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { toDateInputValue } from '@/shared/utils/format';
import { admitInstitution } from '@/features/platform/platform-admin/api/institutionsApi';
import { platformNow } from '@/features/platform/platform-admin/api/security';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import { ADMIT_TEXT } from '@/features/platform/platform-admin/content/institutions';
import type { InstitutionView } from '@/features/platform/platform-admin/types';
import { useSensitiveAction } from '../common/useSensitiveAction';

const TEXT = ADMIT_TEXT;
const DAY_MS = 86_400_000;
const DEFAULT_PILOT_DAYS = 30;
type Mode = keyof typeof TEXT.modes;
const MODE_OPTIONS = (Object.keys(TEXT.modes) as Mode[]).map((value) => ({ value, label: TEXT.modes[value] }));

/** Admits an onboarding institution as a pilot or straight to Active. */
export function AdmitInstitutionCard({ institution }: { institution: InstitutionView }) {
  const user = useCurrentUser();
  const toast = useToast();
  const admit = useMutation(admitInstitution);
  const sensitive = useSensitiveAction();
  const { conflict, capture, clear } = useConflict();
  const planned = institution.pilot;
  const [mode, setMode] = useState<Mode>('pilot');
  const [start, setStart] = useState(() => toDateInputValue(planned ? new Date(planned.start) : platformNow()));
  const [end, setEnd] = useState(() => toDateInputValue(planned ? new Date(planned.end) : new Date(platformNow().getTime() + DEFAULT_PILOT_DAYS * DAY_MS)));
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<{ reason?: string; end?: string }>({});
  const [confirming, setConfirming] = useState(false);

  const onReview = () => {
    const next = {
      reason: reason.trim() ? undefined : TEXT.errors.reason,
      end: mode === 'pilot' && end <= start ? TEXT.errors.dates : undefined,
    };
    setErrors(next);
    if (next.reason || next.end) return;
    setConfirming(true);
  };

  const apply = async (version: number) => {
    try {
      await admit.mutate(user, institution.id, { reason: reason.trim(), pilot: mode === 'pilot' ? { start, end } : null }, version);
      toast.success(TEXT.admitted(institution.shortName));
      clear();
    } catch (caught) {
      if (!capture(caught)) throw caught;
    }
  };

  return (
    <>
      <Card padding="lg" className="flex animate-rise flex-col gap-4">
        <CardHeader className="mb-0" title={TEXT.title} description={TEXT.description} />
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
          <Select label={TEXT.mode} options={MODE_OPTIONS} value={mode} onChange={(e) => setMode(e.target.value)} />
          {mode === 'pilot' && (
            <>
              <Input type="date" label={TEXT.pilotStart} value={start} onChange={(e) => setStart(e.target.value)} containerClassName="animate-rise" />
              <Input type="date" label={TEXT.pilotEnd} value={end} error={errors.end} onChange={(e) => setEnd(e.target.value)} containerClassName="animate-rise" />
            </>
          )}
          <Textarea
            containerClassName="md:col-span-3"
            rows={2}
            label={TEXT.reason}
            placeholder={TEXT.reasonPlaceholder}
            value={reason}
            error={errors.reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
        <div className="flex justify-end">
          <Button loading={admit.pending} onClick={onReview}>
            {TEXT.submit}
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
        tone="info"
        title={TEXT.confirmTitle}
        description={TEXT.confirmDescription}
        summary={<span>{`${institution.name} · ${TEXT.modes[mode]}`}</span>}
        confirmLabel={TEXT.submit}
      />
      {sensitive.dialog}
      <ConflictDialog text={COMMON_TEXT.conflict} conflict={conflict} onReview={clear} onRetry={() => void apply(institution.version)} retrying={admit.pending} />
    </>
  );
}
