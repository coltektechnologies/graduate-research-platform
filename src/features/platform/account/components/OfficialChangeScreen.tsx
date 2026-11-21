import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { Button, buttonClasses, Input, QueryView, Select, Skeleton, Textarea } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { OfficialField } from '@/shared/types/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { submitOfficialChange } from '@/features/platform/account/api/accountApi';
import { ACCOUNT_TEXT, OFFICIAL_FIELD_LABELS } from '@/features/platform/account/content/account';
import { useAccountOverview } from '@/features/platform/account/hooks';

const TEXT = ACCOUNT_TEXT.changeRequest;
const FIELD_OPTIONS = (Object.keys(OFFICIAL_FIELD_LABELS) as OfficialField[]).map((field) => ({
  value: field,
  label: OFFICIAL_FIELD_LABELS[field],
}));

export interface OfficialChangeScreenProps {
  links: { profile: string };
  onSubmitted: () => void;
}

/** Request a change to an institution-managed detail. */
export function OfficialChangeScreen({ links, onSubmitted }: OfficialChangeScreenProps) {
  const user = useCurrentUser();
  const overview = useAccountOverview(user);
  const toast = useToast();
  const submit = useMutation(submitOfficialChange);
  const [field, setField] = useState<OfficialField>('officialName');
  const [requested, setRequested] = useState('');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<{ requested?: string; reason?: string }>({});

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <aside className="flex h-fit flex-col gap-5 rounded-md bg-brand-navy p-6 text-on-dark shadow-md dark:bg-surface-muted">
        <span className="w-fit rounded-pill bg-on-dark/10 px-3 py-1 type-label text-on-dark">{TEXT.badge}</span>
        <div className="flex flex-col gap-2">
          <p className="type-section">{TEXT.panelTitle}</p>
          <p className="text-body text-on-dark/75">{TEXT.panelText}</p>
        </div>
        <div className="flex flex-col gap-3 rounded-md border border-on-dark/10 bg-on-dark/5 p-4">
          <p className="type-card-heading">{TEXT.nextTitle}</p>
          <ol className="stagger flex flex-col gap-2">
            {TEXT.nextSteps.map((step, index) => (
              <li key={step} style={staggerStyle(index)} className="flex items-start gap-3 text-caption text-on-dark/85">
                <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-teal type-label text-on-dark">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
        <p className="text-caption text-on-dark/60">{TEXT.helpText}</p>
      </aside>

      <QueryView
        query={overview}
        loading={<Skeleton className="h-96 w-full rounded-md" />}
      >
        {({ profile }) => {
          const currentValue = profile.official[field];

          const onSubmit = async (event: FormEvent) => {
            event.preventDefault();
            const next = {
              requested: !requested.trim()
                ? TEXT.requestedRequired
                : requested.trim() === currentValue
                  ? TEXT.sameValue
                  : undefined,
              reason: !reason.trim() ? TEXT.reasonRequired : undefined,
            };
            setErrors(next);
            if (next.requested || next.reason) return;
            const created = await submit.mutate(user, { field, requestedValue: requested, reason });
            toast.success(TEXT.submitted(created.reference), TEXT.submittedDetail);
            onSubmitted();
          };

          return (
            <form
              noValidate
              onSubmit={(event) => void onSubmit(event)}
              className="flex flex-col gap-5 rounded-md border border-border bg-surface p-6 shadow-sm"
            >
              <header className="flex flex-col gap-1">
                <p className="type-label text-primary uppercase">{TEXT.eyebrow}</p>
                <h2 className="type-section text-fg">{TEXT.formTitle}</h2>
              </header>
              <Select
                label={TEXT.field}
                options={FIELD_OPTIONS}
                value={field}
                onChange={(event) => {
                  setField(event.target.value as OfficialField);
                  setErrors({});
                }}
              />
              <div className="flex flex-col gap-1.5 rounded-sm border border-border bg-surface-muted px-4 py-3">
                <p className="type-label text-fg-muted uppercase">{TEXT.current}</p>
                <p key={field} className="animate-rise type-card-heading text-fg">
                  {currentValue}
                </p>
              </div>
              <Input
                label={TEXT.requested}
                placeholder={TEXT.requestedPlaceholder}
                value={requested}
                error={errors.requested}
                onChange={(event) => setRequested(event.target.value)}
              />
              <Textarea
                label={TEXT.reason}
                placeholder={TEXT.reasonPlaceholder}
                rows={4}
                value={reason}
                error={errors.reason}
                onChange={(event) => setReason(event.target.value)}
              />
              <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="inline-flex items-start gap-2 text-caption text-info">
                  <Icon name="info" size="sm" className="mt-0.5" />
                  {TEXT.note}
                </p>
                <div className="flex shrink-0 gap-2">
                  <Link to={links.profile} className={buttonClasses({ variant: 'secondary' })}>
                    {TEXT.cancel}
                  </Link>
                  <Button type="submit" loading={submit.pending}>
                    {TEXT.submit}
                  </Button>
                </div>
              </div>
            </form>
          );
        }}
      </QueryView>
    </div>
  );
}
