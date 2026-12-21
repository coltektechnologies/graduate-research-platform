import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Button, buttonClasses, Input, Panel } from "@/shared/components/ui";
import { useMutation } from "@/shared/hooks/useMutation";
import { requestPasswordReset } from "@/features/platform/auth/api/authApi";
import { AUTH_TEXT } from "@/features/platform/auth/content/auth";
import { useTenantBranding } from "@/features/platform/auth/hooks";
import { isEmail } from "@/features/platform/auth/utils";
import { AuthCard, AuthLayout } from "../AuthLayout";
import {
  institutionPanel,
  institutionTitle,
  secureSignInLabel,
} from "../panels";

const TEXT = AUTH_TEXT.forgotPassword;

const getInstitutionTitle = institutionTitle as (
  tenant: ReturnType<typeof useTenantBranding>,
) => string | undefined;
const getSecureSignInLabel = secureSignInLabel as (
  shortName?: string,
) => string | undefined;

export interface ForgotPasswordScreenProps {
  tenantKey: string | null;
  links: { signIn: string };
  onSent: (email: string) => void;
}

/** Request a password reset link. */
export function ForgotPasswordScreen({
  tenantKey,
  links,
  onSent,
}: ForgotPasswordScreenProps) {
  const tenant = useTenantBranding(tenantKey);
  const request = useMutation(requestPasswordReset);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const message = !email
      ? AUTH_TEXT.validation.emailRequired
      : !isEmail(email)
        ? AUTH_TEXT.validation.emailInvalid
        : undefined;
    setError(message);
    if (message) return;
    const result = await request.mutate(email, tenantKey);
    onSent(result.email);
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
          <Input
            label={TEXT.emailLabel}
            type="email"
            autoComplete="email"
            leftIcon="mail"
            hint={TEXT.emailHint}
            value={email}
            error={error}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Button type="submit" size="lg" fullWidth loading={request.pending}>
            {TEXT.submit}
          </Button>
          <Link
            to={links.signIn}
            className={buttonClasses({
              variant: "secondary",
              size: "lg",
              fullWidth: true,
            })}
          >
            {AUTH_TEXT.forgotPassword.back}
          </Link>
        </form>
        <Panel tone="info" size="sm" title={TEXT.privacyTitle}>
          {TEXT.privacyText}
        </Panel>
      </AuthCard>
    </AuthLayout>
  );
}
