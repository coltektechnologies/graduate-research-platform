import { NavLink } from 'react-router-dom';
import { Icon, type IconName } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';

export interface SidebarNavItemProps {
  to: string;
  label: string;
  icon: IconName;
  /** Optional count badge, e.g. unread notifications. */
  count?: number;
  /** Match the path exactly (use for index-like routes such as the dashboard). */
  end?: boolean;
  /** Force the active state, e.g. when a related page is open. */
  active?: boolean;
  /** Icon-only mode: the label becomes a tooltip and the count a dot. */
  collapsed?: boolean;
  onNavigate?: () => void;
  className?: string;
}

/** Sidebar link with default, hover and active states. */
export function SidebarNavItem({ to, label, icon, count, end, active, collapsed = false, onNavigate, className }: SidebarNavItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      aria-label={collapsed ? label : undefined}
      className={({ isActive }) =>
        cn(
          'group relative flex h-9 items-center rounded-xs border type-label',
          collapsed ? 'justify-center px-0' : 'gap-2.5 px-3',
          'transition-colors duration-150 ease-standard',
          'focus-visible:outline-sidebar-indicator',
          isActive || active
            ? 'border-sidebar-border bg-sidebar-item-active text-sidebar-fg'
            : 'border-transparent bg-sidebar-item text-sidebar-fg-muted hover:border-sidebar-border hover:bg-sidebar-item-hover hover:text-sidebar-fg',
          className,
        )
      }
    >
      {({ isActive }) => (
        <>
          {(isActive || active) && (
            <span
              aria-hidden="true"
              className="absolute top-2 bottom-2 left-0 w-0.5 origin-center animate-grow-y rounded-pill bg-sidebar-indicator"
            />
          )}
          <Icon
            name={icon}
            size="sm"
            className={cn('transition-transform duration-150 group-hover:scale-110', isActive || active ? 'text-sidebar-indicator' : 'text-current')}
          />
          {!collapsed && <span className="truncate">{label}</span>}
          {count !== undefined && count > 0 &&
            (collapsed ? (
              <span aria-hidden="true" className="absolute top-1.5 right-2 size-2 animate-pop-in rounded-full bg-sidebar-indicator" />
            ) : (
              <span className="ml-auto rounded-pill bg-sidebar-indicator px-1.5 type-caption text-sidebar">
                {count > 99 ? '99+' : count}
              </span>
            ))}
        </>
      )}
    </NavLink>
  );
}
