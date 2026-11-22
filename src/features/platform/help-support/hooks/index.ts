import { useCurrentUser } from '@/shared/hooks/useSession';
import { useQuery } from '@/shared/hooks/useQuery';
import { getHelpContacts, getMyRequest, listMyRequests, subscribeToHelp } from '@/features/platform/help-support/api/helpApi';

export const useMyRequests = () => {
  const user = useCurrentUser();
  return useQuery(`help:requests:${user.id}`, () => listMyRequests(user), subscribeToHelp);
};

export const useMyRequest = (id: string) => useQuery(`help:request:${id}`, () => getMyRequest(id), subscribeToHelp);

export const useHelpContacts = () => {
  const user = useCurrentUser();
  return useQuery(`help:contacts:${user.id}`, () => getHelpContacts(user), subscribeToHelp);
};
