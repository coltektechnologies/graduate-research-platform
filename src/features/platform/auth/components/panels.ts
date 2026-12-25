import { joinMeta } from "@/shared/utils/format";
import { AUTH_TEXT, INSTITUTION_PANEL, PLATFORM_PANEL } from "../content/auth";
import type { AuthPanelContent } from "./AuthLayout";

/**
 * Left panel for institution screens. The institution name sits above the headline;
 * it shows a loading line until the institution loads, and a neutral label when none is known.
 */
export const institutionPanel = (
  institutionName: string | undefined,
  card?: AuthPanelContent["card"],
): AuthPanelContent => ({
  eyebrow:
    institutionName === undefined
      ? undefined
      : institutionName === AUTH_TEXT.institutionFallback.name
        ? INSTITUTION_PANEL.eyebrow
        : institutionName,
  title: INSTITUTION_PANEL.title,
  description: INSTITUTION_PANEL.description,
  card: card ?? INSTITUTION_PANEL.card,
});

/** Institution lookup state used by the helpers below. */
interface InstitutionState {
  status: string;
  data?: { name?: string; shortName?: string } | null;
}

/** Panel title: empty while loading, the institution name, or a neutral title when none is known. */
export const institutionTitle = (
  tenant: InstitutionState,
): string | undefined =>
  tenant.status === "loading"
    ? undefined
    : (tenant.data?.name ?? AUTH_TEXT.institutionFallback.name);

/** Context pill text, e.g. "Secure sign-in · UENR", or a neutral label when no institution is known. */
export const secureSignInLabel = (shortName?: string | null): string =>
  joinMeta(
    AUTH_TEXT.secureSignIn,
    shortName || AUTH_TEXT.institutionFallback.shortName,
  );

/** Left panel for platform operator screens. */
export const platformPanel = (
  overrides: Partial<AuthPanelContent> = {},
): AuthPanelContent => ({
  eyebrow: PLATFORM_PANEL.eyebrow,
  title: PLATFORM_PANEL.title,
  description: PLATFORM_PANEL.description,
  card: PLATFORM_PANEL.card,
  footerLinks: PLATFORM_PANEL.footerLinks,
  ...overrides,
});
