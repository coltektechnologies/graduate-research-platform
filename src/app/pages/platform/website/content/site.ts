import { PATHS } from '@/app/router/paths';
import type { LogoContent, WebsiteLink } from '@/features/platform/website';
import { APP_CONFIG } from '@/shared/config/app';

/** Product name used across the website. */
export const BRAND = APP_CONFIG.organisation;

export const LOGO: LogoContent = {
  // Add the logo file to /public and put its path here, e.g. '/logo.svg'.
  src: '',
  name: BRAND,
};

export const NAV_LINKS: WebsiteLink[] = [
  { label: 'Product', to: PATHS.website.product },
  { label: 'How it works', to: PATHS.website.howItWorks },
  { label: 'For universities', to: PATHS.website.universities },
  { label: 'Repository', to: PATHS.website.repository },
  { label: 'Security', to: PATHS.website.security },
  { label: 'About', to: PATHS.website.about },
];

export const SIGN_IN: WebsiteLink = { label: 'Sign in', to: PATHS.platform.dashboard };
export const REQUEST_DEMO: WebsiteLink = { label: 'Request demo', to: PATHS.website.contact };

export const FOOTER = {
  tagline: 'Graduate research management for accountable institutional workflows.',
  legalLinks: [
    { label: 'Privacy', to: PATHS.website.security },
    { label: 'Security', to: PATHS.website.security },
    { label: 'Help', to: PATHS.website.contact },
  ] satisfies WebsiteLink[],
  copyright: `© ${new Date().getFullYear()} ${BRAND}. All rights reserved.`,
};
