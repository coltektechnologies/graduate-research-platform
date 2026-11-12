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
  onNavigate?: () => void;
  className?: string;
}

/** Figma "Sidebar Nav Item": default (left column) and active/hover (right column) states. */
export function SidebarNavItem({ to, label, icon, count, end, onNavigate, className }: SidebarNavItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group relative flex h-9 items-center gap-2.5 rounded-xs border px-3 text-caption font-medium',
          'transition-colors duration-150 ease-standard',
          'focus-visible:outline-sidebar-indicator',
          isActive
            ? 'border-sidebar-border bg-sidebar-item-active text-sidebar-fg'
            : 'border-transparent bg-sidebar-item text-sidebar-fg-muted hover:border-sidebar-border hover:bg-sidebar-item-hover hover:text-sidebar-fg',
          className,
        )
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span aria-hidden="true" className="absolute top-2 bottom-2 left-0 w-0.5 rounded-pill bg-sidebar-indicator" />
          )}
          <Icon name={icon} size="sm" className={isActive ? 'text-sidebar-indicator' : 'text-current'} />
          <span className="truncate">{label}</span>
          {count !== undefined && count > 0 && (
            <span className="ml-auto rounded-pill bg-sidebar-indicator px-1.5 text-micro leading-[18px] font-semibold text-sidebar">
              {count > 99 ? '99+' : count}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}
