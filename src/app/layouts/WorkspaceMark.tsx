import { Link } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { APP_CONFIG } from '@/shared/config/app';
import { useSession } from '@/shared/hooks/useSession';
import { cn } from '@/shared/utils/cn';
import { ROLE_HOME } from './navigation';

/** Product mark at the top of the sidebar. Links to the role's home. */
export function WorkspaceMark({ compact = false, className }: { compact?: boolean; className?: string }) {
  const { user } = useSession();
  const home = user ? ROLE_HOME[user.role] : PATHS.platform.home;

  return (
    <Link
      to={home}
      className={cn('inline-flex items-center gap-2 type-section text-sidebar-fg', compact && 'justify-center', className)}
      aria-label={`${APP_CONFIG.workspace.name} home`}
    >
      <span>{APP_CONFIG.workspace.mark}</span>
      {!compact && <span className="type-body-medium">{APP_CONFIG.workspace.name}</span>}
    </Link>
  );
}
