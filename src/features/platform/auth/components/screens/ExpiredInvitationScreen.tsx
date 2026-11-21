import { Link } from "react-router-dom";
import { buttonClasses, Panel, StatusBadge } from "@/shared/components/ui";
import {
  AUTH_TEXT,
  INSTITUTION_PANEL,
} from "@/features/platform/auth/content/auth";
import { AuthCard, AuthLayout } from "../AuthLayout";
import { secureSignInLabel } from "../panels";

const TEXT = AUTH_TEXT.invitationExpired;
const FALLBACK_NAME = (AUTH_TEXT.institutionFallback as { name: string }).name;
const getSecureSignInLabel = secureSignInLabel as (
  shortName?: string,
) => string | undefined;

export interface ExpiredInvitationScreenProps {
  institutionName?: string;
  links: { signIn: string; help: string };
}

/** Shown when an invitation link can no longer be used. */
export function ExpiredInvitationScreen({
  institutionName,
  links,
}: ExpiredInvitationScreenProps) {
  return (
    <AuthLayout
      panel={{
        eyebrow: INSTITUTION_PANEL.eyebrow,
        title: institutionName ?? FALLBACK_NAME,
        description: INSTITUTION_PANEL.description,
        card: { title: TEXT.panelTitle, text: TEXT.panelText },
        footerLinks: TEXT.footerLinks,
      }}
      contextLabel={getSecureSignInLabel()}
    >
      <AuthCard
        eyebrow={TEXT.eyebrow}
        title={TEXT.title}
        description={TEXT.description}
        after={
          <div className="flex flex-col gap-3">
            <Link
              to={links.help}
              className={buttonClasses({ size: "lg", fullWidth: true })}
            >
              {TEXT.contact}
            </Link>
            <Link
              to={links.signIn}
              className={buttonClasses({
                variant: "secondary",
                size: "lg",
                fullWidth: true,
              })}
            >
              {TEXT.back}
            </Link>
          </div>
        }
      >
        <StatusBadge tone="danger" dot>
          {TEXT.badge}
        </StatusBadge>
        <Panel tone="danger" size="sm" title={TEXT.whyTitle} icon>
          {TEXT.whyText}
        </Panel>
        <Panel size="sm" title={TEXT.howTitle}>
          <ol className="flex list-decimal flex-col gap-1 pl-4">
            {TEXT.howSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </Panel>
      </AuthCard>
    </AuthLayout>
  );
}
