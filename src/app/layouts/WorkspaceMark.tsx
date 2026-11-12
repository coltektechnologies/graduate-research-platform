import { Link } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { APP_CONFIG } from '@/shared/config/app';
import { cn } from '@/shared/utils/cn';

/** Workspace identity shown at the top of the sidebar (Figma: "GF GradFlow"). */
export function WorkspaceMark({ className }: { className?: string }) {
  return (
    <Link
      to={PATHS.platform.dashboard}
      className={cn('inline-flex items-center gap-2 text-body font-semibold text-sidebar-fg', className)}
      aria-label={`${APP_CONFIG.workspace.name} home`}
    >
      <span className="font-bold tracking-tight">{APP_CONFIG.workspace.mark}</span>
      <span className="font-medium">{APP_CONFIG.workspace.name}</span>
    </Link>
  );
}
