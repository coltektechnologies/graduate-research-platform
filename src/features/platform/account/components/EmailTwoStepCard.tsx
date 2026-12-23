import { useState, type FormEvent } from 'react';
import { Button, Card, CardHeader, Input, PasswordInput, Panel, QueryView, Skeleton, StatusBadge } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useQuery } from '@/shared/hooks/useQuery';
import { useToast } from '@/shared/hooks/useToast';
import { confirmEmailTwoStep, getEmailTwoStep, requestEmailTwoStep, subscribeToAccount, type EmailTwoStep } from '@/features/platform/account/api/accountApi';
import { ACCOUNT_TEXT } from '@/features/platform/account/content/account';

const TEXT = ACCOUNT_TEXT.security;
const CODE = /^\d{6}$/;

/** Turns the email sign-in code on or off: password first, then the code sent by email. */
function EmailTwoStepForm({ setting }: { setting: EmailTwoStep }) {
  const toast = useToast();
  const request = useMutation(requestEmailTwoStep);
  const confirm = useMutation(confirmEmailTwoStep);
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [flow, setFlow] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const target = !setting.enabled;

  const reset = () => {
    setOpen(false);
    setPassword('');
    setFlow(null);
    setCode('');
    setError(undefined);
  };

  const onRequest = async (event: FormEvent) => {
    event.preventDefault();
    if (!password) {
      setError(TEXT.passwordRequired);
      return;
    }
    setError(undefined);
    setFlow(await request.mutate(target, password));
    setPassword('');
    toast.info(TEXT.emailSent);
  };

  const onConfirm = async (event: FormEvent) => {
    event.preventDefault();
    if (!flow) return;
    if (!CODE.test(code.trim())) {
      setError(TEXT.emailCodeRequired);
      return;
    }
    const enabled = await confirm.mutate(flow, code);
    toast.success(TEXT.emailSaved(enabled));
    reset();
  };

  if (!open) {
    return (
      <Button variant="secondary" size="sm" className="self-start" onClick={() => setOpen(true)}>
        {setting.enabled ? TEXT.emailTurnOff : TEXT.emailTurnOn}
      </Button>
    );
  }

  return flow ? (
    <form noValidate onSubmit={(event) => void onConfirm(event)} className="flex animate-rise flex-col gap-3 sm:flex-row sm:items-end">
      <Input
        label={TEXT.emailCode}
        inputMode="numeric"
        autoComplete="one-time-code"
        size="md"
        containerClassName="flex-1"
        value={code}
        error={error}
        onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
      />
      <div className="flex gap-2">
        <Button variant="secondary" onClick={reset} disabled={confirm.pending}>
          {TEXT.cancel}
        </Button>
        <Button type="submit" loading={confirm.pending}>
          {TEXT.emailConfirm}
        </Button>
      </div>
    </form>
  ) : (
    <form noValidate onSubmit={(event) => void onRequest(event)} className="flex animate-rise flex-col gap-3 sm:flex-row sm:items-end">
      <PasswordInput
        label={TEXT.emailPassword}
        hint={TEXT.emailPasswordHint}
        autoComplete="current-password"
        containerClassName="flex-1"
        value={password}
        error={error}
        onChange={(event) => setPassword(event.target.value)}
      />
      <div className="flex gap-2">
        <Button variant="secondary" onClick={reset} disabled={request.pending}>
          {TEXT.cancel}
        </Button>
        <Button type="submit" loading={request.pending}>
          {TEXT.emailContinue}
        </Button>
      </div>
    </form>
  );
}

/** Email sign-in code setting for institution accounts. */
export function EmailTwoStepCard() {
  const setting = useQuery('account:email-two-step', getEmailTwoStep, subscribeToAccount);

  return (
    <QueryView query={setting} loading={<Skeleton className="h-32 w-full rounded-md" />}>
      {(data) => (
        <Card className="flex flex-col gap-4">
          <CardHeader
            className="mb-0"
            title={TEXT.emailTitle}
            description={TEXT.emailDescription}
            actions={data.available ? <StatusBadge tone={data.enabled ? 'success' : 'neutral'}>{data.enabled ? TEXT.emailBadgeOn : TEXT.emailBadgeOff}</StatusBadge> : undefined}
          />
          <Panel tone={data.enabled ? 'success' : 'neutral'} size="sm">
            {!data.available ? TEXT.emailUnavailable : data.mandatory || data.required ? TEXT.emailRequired : data.enabled ? TEXT.emailOn : TEXT.emailOff}
          </Panel>
          {data.available && !data.mandatory && !data.required && <EmailTwoStepForm setting={data} />}
        </Card>
      )}
    </QueryView>
  );
}
