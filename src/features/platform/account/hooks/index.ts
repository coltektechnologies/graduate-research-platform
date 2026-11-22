import { useQuery } from '@/shared/hooks/useQuery';
import type { SessionUser } from '@/shared/types/platform';
import { getAcademicContexts, getAccountOverview, subscribeToAccount } from '@/features/platform/account/api/accountApi';

/** Profile, session device and pending change requests for the signed-in user. */
export const useAccountOverview = (user: SessionUser) =>
  useQuery(`account:${user.id}:${user.name}`, () => getAccountOverview(user), subscribeToAccount);

/** Institution contexts the user can switch between. */
export const useAcademicContexts = (user: SessionUser) => useQuery(`contexts:${user.id}`, () => getAcademicContexts(user));
