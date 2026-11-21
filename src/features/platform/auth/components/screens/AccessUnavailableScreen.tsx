import { Link } from "react-router-dom";
import { buttonClasses, Panel, StatusBadge } from "@/shared/components/ui";
import {
  AUTH_TEXT,
  INSTITUTION_PANEL,
} from "@/features/platform/auth/content/auth";
import { useTenantBranding } from "@/features/platform/auth/hooks";
import { AuthCard, AuthLayout } from "../AuthLayout";
import { institutionTitle, secureSignInLabel } from "../panels";

const TEXT = AUTH_TEXT.accessUnavailable;

const getInstitutionTitle = institutionTitle as (
  tenant: ReturnType<typeof useTenantBranding>,
) => string | undefined;
const getSecureSignInLabel = secureSignInLabel as (
  shortName?: string,
) => string | undefined;

export interface AccessUnavailableScreenProps {
  tenantKey: string | null;
  links: { signIn: string; help: string };
}

/** Shown when a suspended account tries to sign in. */
export function AccessUnavailableScreen({
  tenantKey,
  links,
}: AccessUnavailableScreenProps) {
  const tenant = useTenantBranding(tenantKey);

  return (
    <AuthLayout
      panel={{
        eyebrow: INSTITUTION_PANEL.eyebrow,
        title: getInstitutionTitle(tenant),
        description: INSTITUTION_PANEL.description,
        card: { title: TEXT.panelTitle, text: TEXT.panelText },
        footerLinks: TEXT.footerLinks,
      }}
      contextLabel={getSecureSignInLabel(tenant.data?.shortName)}
    >
      <AuthCard
        eyebrow={TEXT.eyebrow}
        title={TEXT.title}
        description={TEXT.description}
        after={
          <div className="flex flex-col items-center gap-2 text-center text-caption text-fg-muted">
            <p>{TEXT.footnote}</p>
            <Link
              to={links.signIn}
              className="font-medium text-primary hover:underline"
            >
              {TEXT.back}
            </Link>
          </div>
        }
      >
        <StatusBadge tone="warning" dot>
          {TEXT.badge}
        </StatusBadge>
        <Panel tone="warning" size="sm" title={TEXT.preservedTitle} icon>
          {TEXT.preservedText}
        </Panel>
        <Panel size="sm" title={TEXT.canDoTitle}>
          <ul className="flex list-disc flex-col gap-1 pl-4">
            {TEXT.canDo.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Panel>
        <Link
          to={links.help}
          className={buttonClasses({ size: "lg", fullWidth: true })}
        >
          {TEXT.help}
        </Link>
      </AuthCard>
    </AuthLayout>
  );
}
