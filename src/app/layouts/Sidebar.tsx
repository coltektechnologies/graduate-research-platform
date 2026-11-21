import { useLocation } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { IdentityBlock, SidebarNavItem } from '@/shared/components/ui';
import { ROLE_CONFIG } from '@/shared/config/roles';
import { useSession } from '@/shared/hooks/useSession';
import { cn } from '@/shared/utils/cn';
import { sectionsForRole, type NavItem, type NavSection } from './navigation';
import { WorkspaceMark } from './WorkspaceMark';

export interface SidebarProps {
  /** Override the sections for the signed-in role. */
  sections?: NavSection[];
  onNavigate?: () => void;
  className?: string;
}

const isAlsoActive = (item: NavItem, pathname: string) =>
  item.alsoActiveOn?.some((path) => pathname === path || pathname.startsWith(`${path}/`)) ?? false;

/** Fixed navigation column with the workspace mark, role links and the signed-in account. */
export function Sidebar({ sections, onNavigate, className }: SidebarProps) {
  const { user } = useSession();
  const { pathname } = useLocation();
  if (!user) return null;

  const role = ROLE_CONFIG[user.role];
  const navSections = sections ?? sectionsForRole(user.role);

  return (
    <aside
      aria-label="Primary"
      className={cn('flex h-full w-sidebar flex-col bg-sidebar text-sidebar-fg dark:border-r dark:border-sidebar-border', className)}
    >
      <div className="flex h-topbar shrink-0 flex-col justify-center px-5">
        <WorkspaceMark />
        <p className="mt-0.5 text-micro font-medium tracking-wider text-sidebar-fg-muted uppercase">{role.workspaceLabel}</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pt-3 pb-4 [scrollbar-width:thin]">
        {navSections.map((section) => (
          <div key={section.id} className="mt-4 first:mt-0">
            {section.label && (
              <p className="px-3 pb-2 text-micro font-semibold tracking-wider text-sidebar-fg-muted uppercase">
                {section.label}
              </p>
            )}
            <ul className="flex flex-col gap-1">
              {section.items.map((item) => (
                <li key={item.id}>
                  <SidebarNavItem
                    to={item.to}
                    label={item.title}
                    icon={item.icon}
                    end={item.end}
                    active={isAlsoActive(item, pathname)}
                    count={item.icon === 'notifications' ? user.unreadNotifications : undefined}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 p-3">
        <IdentityBlock
          name={user.name}
          roleLabel={role.label}
          context={user.context}
          avatarUrl={user.avatarUrl}
          profileHref={PATHS.account.profile}
          settingsHref={PATHS.account.security}
        />
      </div>
    </aside>
  );
}
