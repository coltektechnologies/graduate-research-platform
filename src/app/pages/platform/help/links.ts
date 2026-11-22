import { buildPath, PATHS } from '@/app/router/paths';
import type { HelpLinks } from '@/features/platform/help-support';

const P = PATHS.help;

/** Every Help & Support destination, built from the route paths. */
export const HELP_LINKS: HelpLinks = {
  home: P.home,
  newRequest: P.newRequest,
  requests: P.requests,
  request: (requestId) => buildPath(P.requestDetail, { requestId }),
};
