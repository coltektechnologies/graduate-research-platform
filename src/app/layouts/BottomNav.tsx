import { NavLink } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { useSession } from '@/shared/hooks/useSession';
import { cn } from '@/shared/utils/cn';
import { primaryItemsForRole, type NavItem } from './navigation';

export interface BottomNavProps {
  /** Override the items for the signed-in role. */
  items?: NavItem[];
  onOpenMore: () => void;
}

const itemClasses = 'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-micro font-medium transition-colors';

/** Mobile bottom navigation for the role's main destinations. */
export function BottomNav({ items, onOpenMore }: BottomNavProps) {
  const { user } = useSession();
  if (!user) return null;
  const navItems = (items ?? primaryItemsForRole(user.role)).slice(0, 4);

  return (
    <nav
      aria-label="Primary destinations"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex h-bottom-nav items-stretch">
        {navItems.map((item) => (
          <li key={item.id} className="flex flex-1">
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) => cn(itemClasses, isActive ? 'text-primary' : 'text-fg-muted')}
            >
              {({ isActive }) => (
                <>
                  <Icon name={item.icon} size="md" className={cn('transition-transform duration-200', isActive && '-translate-y-0.5')} />
                  <span className="max-w-full truncate px-1">{item.title}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
        <li className="flex flex-1">
          <button type="button" onClick={onOpenMore} className={cn(itemClasses, 'text-fg-muted')}>
            <Icon name="more" size="md" />
            <span>More</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
