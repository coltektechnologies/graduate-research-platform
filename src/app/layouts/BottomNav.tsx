import { NavLink } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import { PRIMARY_NAV_ITEMS, type NavItem } from './navigation';

export interface BottomNavProps {
  items?: NavItem[];
  onOpenMore: () => void;
}

const itemClasses = 'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-micro font-medium transition-colors';

/** Mobile bottom navigation for primary destinations (Figma: Responsive implementation). */
export function BottomNav({ items = PRIMARY_NAV_ITEMS, onOpenMore }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary destinations"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex h-bottom-nav items-stretch">
        {items.map((item) => (
          <li key={item.id} className="flex flex-1">
            <NavLink
              to={item.to}
              className={({ isActive }) => cn(itemClasses, isActive ? 'text-primary' : 'text-fg-muted')}
            >
              <Icon name={item.id} size="md" />
              <span className="max-w-full truncate px-1">{item.title}</span>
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
