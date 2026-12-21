import { Link } from 'react-router-dom';
import { Button, buttonClasses, IconTile, Panel } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useToast } from '@/shared/hooks/useToast';
import { requestPasswordReset } from '@/features/platform/auth/api/authApi';
import { AUTH_TEXT } from '@/features/platform/auth/content/auth';
import { useTenantBranding } from '@/features/platform/auth/hooks';
import { AuthCard, AuthLayout } from '../AuthLayout';
import { institutionPanel, institutionTitle, secureSignInLabel } from '../panels';

const TEXT = AUTH_TEXT.resetLinkSent;

const getInstitutionTitle = institutionTitle as (tenant: ReturnType<typeof useTenantBranding>) => string | undefined;
const getSecureSignInLabel = secureSignInLabel as (shortName?: string) => string | undefined;

export interface ResetLinkSentScreenProps {
  tenantKey: string | null;
  email: string | null;
  links: { signIn: string };
}

/** Confirmation after a reset link is requested. */
export function ResetLinkSentScreen({ tenantKey, email, links }: ResetLinkSentScreenProps) {
  const tenant = useTenantBranding(tenantKey);
  const toast = useToast();
  const resend = useMutation(requestPasswordReset);
  const address = email ?? TEXT.fallbackEmail;

  const onResend = async () => {
    await resend.mutate(address, tenantKey);
    toast.success(TEXT.resent, TEXT.resentDetail);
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
          <Panel size="sm" title={TEXT.missingTitle} className="animate-rise">
            {TEXT.missingText}
          </Panel>
        }
      >
        <div className="flex items-center gap-4 rounded-md border border-success/20 bg-success-soft p-4">
          <IconTile icon="mailCheck" tone="success" className="animate-check bg-surface" />
          <div className="flex min-w-0 flex-col">
            <p className="text-body font-semibold text-fg">{TEXT.requestedTitle}</p>
            <p className="truncate text-caption text-fg-muted">{address}</p>
            <p className="text-caption text-fg-muted">{TEXT.requestedNote}</p>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <Link to={links.signIn} className={buttonClasses({ size: 'lg', fullWidth: true })}>
            {TEXT.returnToSignIn}
          </Link>
          <Button variant="secondary" size="lg" fullWidth loading={resend.pending} onClick={() => void onResend()}>
            {TEXT.resend}
          </Button>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}