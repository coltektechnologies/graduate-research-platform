import { useLocation } from "react-router-dom";
import { PATHS } from "@/app/router/paths";
import { Icon } from "@/shared/components/icons";
import { IdentityBlock, SidebarNavItem } from "@/shared/components/ui";
import { ROLE_CONFIG } from "@/shared/config/roles";
import { useSession } from "@/shared/hooks/useSession";
import { cn } from "@/shared/utils/cn";
import { useUnreadNotificationCount } from "@/features/platform/notifications";
import { SHELL_TEXT } from "./content";
import { sectionsForUser, type NavItem, type NavSection } from "./navigation";
import { WorkspaceMark } from "./WorkspaceMark";

const TEXT = SHELL_TEXT.sidebar;

export interface SidebarProps {
  /** Override the sections for the signed-in role. */
  sections?: NavSection[];
  onNavigate?: () => void;
  /** Icon-only mode for desktop. */
  collapsed?: boolean;
  /** Shows the collapse button when provided. */
  onToggleCollapse?: () => void;
  className?: string;
}

const isAlsoActive = (item: NavItem, pathname: string) =>
  item.alsoActiveOn?.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  ) ?? false;

/** Navigation column with the workspace mark, role links and the signed-in account. */
export function Sidebar({
  sections,
  onNavigate,
  collapsed = false,
  onToggleCollapse,
  className,
}: SidebarProps) {
  const { user } = useSession();
  const { pathname } = useLocation();
  const unread = useUnreadNotificationCount();
  if (!user) return null;

  const role = ROLE_CONFIG[user.role];
  const navSections = sections ?? sectionsForUser(user);

  return (
    <aside
      aria-label={TEXT.label}
      className={cn(
        "flex h-full flex-col overflow-hidden bg-sidebar text-sidebar-fg transition-[width] duration-200 ease-standard dark:border-r dark:border-sidebar-border",
        collapsed ? "w-sidebar-collapsed" : "w-sidebar",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-topbar shrink-0 items-center gap-2",
          collapsed ? "flex-col justify-center px-2" : "px-5",
        )}
      >
        <div
          className={cn(
            "flex min-w-0 flex-col justify-center",
            !collapsed && "flex-1",
          )}
        >
          <WorkspaceMark compact={collapsed} />
          {!collapsed && (
            <p className="mt-0.5 truncate type-caption text-sidebar-fg-muted uppercase">
              {role.workspaceLabel}
            </p>
          )}
        </div>
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? TEXT.expand : TEXT.collapse}
            aria-expanded={!collapsed}
            title={collapsed ? TEXT.expand : TEXT.collapse}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-xs text-sidebar-fg-muted transition-colors duration-150 hover:bg-sidebar-item-hover hover:text-sidebar-fg focus-visible:outline-sidebar-indicator"
          >
            <Icon name={collapsed ? "chevronRight" : "chevronLeft"} size="sm" />
          </button>
        )}
      </div>

      <nav
        className={cn(
          "flex-1 overflow-x-hidden overflow-y-auto pt-3 pb-4 scrollbar-thin",
          collapsed ? "px-2" : "px-3",
        )}
      >
        {navSections.map((section) => (
          <div key={section.id} className="mt-4 first:mt-0">
            {section.label &&
              (collapsed ? (
                <span
                  aria-hidden="true"
                  className="mx-auto mb-2 block h-px w-6 bg-sidebar-border"
                />
              ) : (
                <p className="truncate px-3 pb-2 type-caption text-sidebar-fg-muted uppercase">
                  {section.label}
                </p>
              ))}
            <ul className="flex flex-col gap-1">
              {section.items.map((item) => (
                <li key={item.id}>
                  <SidebarNavItem
                    to={item.to}
                    label={item.title}
                    icon={item.icon}
                    end={item.end}
                    active={isAlsoActive(item, pathname)}
                    count={
                      item.icon === "notifications"
                        ? unread
                        : undefined
                    }
                    collapsed={collapsed}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className={cn("shrink-0", collapsed ? "p-2" : "p-3")}>
        <IdentityBlock
          name={user.name}
          roleLabel={role.label}
          context={user.context}
          avatarUrl={user.avatarUrl}
          profileHref={PATHS.account.profile}
          settingsHref={PATHS.account.security}
          compact={collapsed}
        />
      </div>
    </aside>
  );
}
