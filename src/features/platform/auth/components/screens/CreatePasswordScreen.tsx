import { useState, type FormEvent } from "react";
import { Button, PasswordInput } from "@/shared/components/ui";
import { useMutation } from "@/shared/hooks/useMutation";
import { useToast } from "@/shared/hooks/useToast";
import { resetPassword } from "@/features/platform/auth/api/authApi";
import { AUTH_TEXT } from "@/features/platform/auth/content/auth";
import { useTenantBranding } from "@/features/platform/auth/hooks";
import {
  MIN_NEW_PASSWORD_LENGTH,
  scorePassword,
} from "@/features/platform/auth/utils";
import { AuthCard, AuthLayout } from "../AuthLayout";
import {
  institutionPanel,
  institutionTitle,
  secureSignInLabel,
} from "../panels";
import { PasswordStrengthMeter } from "../PasswordStrengthMeter";

const TEXT = AUTH_TEXT.createPassword;

const getInstitutionTitle = institutionTitle as (
  tenant: ReturnType<typeof useTenantBranding>,
) => string | undefined;
const getSecureSignInLabel = secureSignInLabel as (
  shortName?: string,
) => string | undefined;

export interface CreatePasswordScreenProps {
  tenantKey: string | null;
  onDone: () => void;
}

/** Set a new password from a reset link. */
export function CreatePasswordScreen({
  tenantKey,
  onDone,
}: CreatePasswordScreenProps) {
  const tenant = useTenantBranding(tenantKey);
  const toast = useToast();
  const save = useMutation(resetPassword);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>(
    {},
  );

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next = {
      password:
        password.length < MIN_NEW_PASSWORD_LENGTH
          ? AUTH_TEXT.validation.passwordTooShort
          : undefined,
      confirm:
        confirm !== password
          ? AUTH_TEXT.validation.passwordMismatch
          : undefined,
    };
    setErrors(next);
    if (next.password || next.confirm) return;
    await save.mutate(password);
    toast.success(TEXT.success, TEXT.successDetail);
    onDone();
  };

  return (
    <AuthLayout
      panel={institutionPanel(getInstitutionTitle(tenant))}
      contextLabel={getSecureSignInLabel(tenant.data?.shortName)}
    >
      <AuthCard
        badge={TEXT.badge}
        eyebrow={TEXT.eyebrow}
        title={TEXT.title}
        description={TEXT.description}
        after={
          <p className="px-1 text-caption text-fg-muted">{TEXT.footnote}</p>
        }
      >
        <form
          noValidate
          onSubmit={(event) => void onSubmit(event)}
          className="flex flex-col gap-4"
        >
          <PasswordInput
            label={TEXT.newLabel}
            autoComplete="new-password"
            hint={TEXT.newHint}
            value={password}
            error={errors.password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <PasswordInput
            label={TEXT.confirmLabel}
            autoComplete="new-password"
            hint={TEXT.confirmHint}
            value={confirm}
            error={errors.confirm}
            onChange={(event) => setConfirm(event.target.value)}
          />
          <PasswordStrengthMeter score={scorePassword(password)} />
          <Button type="submit" size="lg" fullWidth loading={save.pending}>
            {TEXT.submit}
          </Button>
        </form>
      </AuthCard>
    </AuthLayout>
  );
}
