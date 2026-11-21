import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Button, Input, Panel, PasswordInput } from "@/shared/components/ui";
import { useMutation } from "@/shared/hooks/useMutation";
import type { RoleKey } from "@/shared/types/platform";
import {
  isAuthError,
  signInToInstitution,
} from "@/features/platform/auth/api/authApi";
import { AUTH_TEXT } from "@/features/platform/auth/content/auth";
import {
  authErrorMessage,
  useTenantBranding,
} from "@/features/platform/auth/hooks";
import { isEmail } from "@/features/platform/auth/utils";
import { AuthCard, AuthLayout } from "../AuthLayout";
import {
  institutionPanel,
  institutionTitle,
  secureSignInLabel,
} from "../panels";

const TEXT = AUTH_TEXT.institutionSignIn;

const getInstitutionTitle = institutionTitle as (
  tenant: ReturnType<typeof useTenantBranding>,
) => string | undefined;
const getSecureSignInLabel = secureSignInLabel as (
  shortName?: string,
) => string | undefined;

export interface InstitutionSignInScreenProps {
  tenantKey: string | null;
  links: { forgotPassword: string; platformSignIn: string; help: string };
  onSignedIn: (role: RoleKey) => void;
  onSuspended: () => void;
}

/** Institution sign in for students and staff. */
export function InstitutionSignInScreen({
  tenantKey,
  links,
  onSignedIn,
  onSuspended,
}: InstitutionSignInScreenProps) {
  const tenant = useTenantBranding(tenantKey);
  const signIn = useMutation(signInToInstitution);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const errors = {
      email: !email
        ? AUTH_TEXT.validation.emailRequired
        : !isEmail(email)
          ? AUTH_TEXT.validation.emailInvalid
          : undefined,
      password: !password ? AUTH_TEXT.validation.passwordRequired : undefined,
    };
    setFieldErrors(errors);
    setFormError(null);
    if (errors.email || errors.password) return;
    try {
      const result = await signIn.mutate({ email, password });
      onSignedIn(result.role);
    } catch (error) {
      if (isAuthError(error) && error.code === "account_suspended") {
        onSuspended();
        return;
      }
      setFormError(authErrorMessage(error));
      setAttempts((value) => value + 1);
    }
  };

  return (
    <AuthLayout
      panel={institutionPanel(getInstitutionTitle(tenant))}
      contextLabel={getSecureSignInLabel(tenant.data?.shortName)}
    >
      <AuthCard
        eyebrow={TEXT.eyebrow}
        title={TEXT.title}
        description={TEXT.description}
        shakeKey={attempts}
        after={
          <div className="flex flex-col items-center gap-2 text-caption text-fg-muted">
            <p>
              {TEXT.trouble}{" "}
              <Link
                to={links.help}
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                {TEXT.getHelp}
              </Link>
            </p>
            <Link
              to={links.platformSignIn}
              className="hover:text-primary hover:underline"
            >
              {TEXT.platformLink}
            </Link>
          </div>
        }
      >
        <form
          noValidate
          onSubmit={(event) => void onSubmit(event)}
          className="flex flex-col gap-4"
        >
          {formError && (
            <Panel
              tone="danger"
              size="sm"
              role="alert"
              className="animate-rise"
            >
              {formError}
            </Panel>
          )}
          <Input
            label={TEXT.emailLabel}
            type="email"
            autoComplete="username"
            leftIcon="mail"
            placeholder={TEXT.emailPlaceholder}
            hint={TEXT.emailHint}
            value={email}
            error={fieldErrors.email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <div className="flex flex-col gap-2">
            <PasswordInput
              label={TEXT.passwordLabel}
              autoComplete="current-password"
              hint={TEXT.passwordHint}
              value={password}
              error={fieldErrors.password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <Link
              to={links.forgotPassword}
              className="self-end text-caption font-medium text-primary hover:underline"
            >
              {TEXT.forgotPassword}
            </Link>
          </div>
          <Button type="submit" size="lg" fullWidth loading={signIn.pending}>
            {TEXT.submit}
          </Button>
        </form>

        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-3 type-label text-fg-subtle uppercase">
            <span className="h-px flex-1 bg-border" />
            {TEXT.needAccess}
            <span className="h-px flex-1 bg-border" />
          </p>
          <Panel size="sm" title={TEXT.noRegistrationTitle}>
            {TEXT.noRegistrationText}
          </Panel>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
