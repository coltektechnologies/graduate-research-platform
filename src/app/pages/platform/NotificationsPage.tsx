import { buildPath, PATHS } from '@/app/router/paths';
import { NotificationsScreen, type NotificationLinks } from '@/features/platform/notifications';
import { useCurrentUser } from '@/shared/hooks/useSession';

/** Institution admins open tickets and access requests in their support area; everyone else in Help & support. */
const ADMIN_LINKS: NotificationLinks = {
  ticket: (ticketId) => buildPath(PATHS.institutionAdmin.supportTicket, { ticketId }),
  accessRequest: (requestId) => buildPath(PATHS.institutionAdmin.supportAccessRequest, { requestId }),
};

const MEMBER_LINKS: NotificationLinks = {
  ticket: (requestId) => buildPath(PATHS.help.requestDetail, { requestId }),
};

export default function NotificationsPage() {
  const user = useCurrentUser();
  return <NotificationsScreen links={user.role === 'INSTITUTION_ADMIN' ? ADMIN_LINKS : MEMBER_LINKS} />;
}
