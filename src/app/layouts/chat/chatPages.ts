import { PATHS } from '@/app/router/paths';

/**
 * Pages that show the Gale Assistant chat button: the public website, sign-in and forgot password.
 * Not invitation or password-reset links, platform staff sign-in, or anything signed in.
 */
const CHAT_PAGES: ReadonlySet<string> = new Set([
  ...Object.values(PATHS.website).filter((path) => !path.includes('#')),
  PATHS.auth.signIn,
  PATHS.auth.forgotPassword,
  PATHS.auth.resetLinkSent,
]);

export function showsChat(pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return CHAT_PAGES.has(path);
}
