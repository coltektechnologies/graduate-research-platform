import { useNavigate } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { Icon } from '@/shared/components/icons';
import { Avatar, Dropdown } from '@/shared/components/ui';
import { useTheme } from '@/shared/hooks/useTheme';
import { MOCK_SESSION_USER } from '@/mocks/session';

/** Account menu (Figma: "Account actions → Mobile Account Menu"). */
export function AccountMenu() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const user = MOCK_SESSION_USER;

  return (
    <Dropdown
      header={
        <div className="flex flex-col">
          <span className="text-body font-medium text-fg">{user.name}</span>
          <span className="truncate text-caption text-fg-muted">{user.email}</span>
        </div>
      }
      sections={[
        {
          id: 'account',
          items: [
            { id: 'profile', label: 'View profile', icon: 'user', onSelect: () => void navigate(PATHS.platform.profile) },
            { id: 'settings', label: 'Account & settings', icon: 'settings', onSelect: () => void navigate(PATHS.platform.settings) },
            {
              id: 'theme',
              label: theme === 'dark' ? 'Light mode' : 'Dark mode',
              icon: theme === 'dark' ? 'themeLight' : 'themeDark',
              onSelect: toggleTheme,
            },
            { id: 'help', label: 'Help & support', icon: 'helpSupport', onSelect: () => void navigate(PATHS.platform.helpSupport) },
          ],
        },
        {
          id: 'session',
          items: [{ id: 'sign-out', label: 'Sign out', icon: 'signOut', tone: 'danger', onSelect: () => void navigate(PATHS.platform.home) }],
        },
      ]}
      trigger={({ triggerProps, open }) => (
        <button
          type="button"
          {...triggerProps}
          aria-label="Open account menu"
          className="inline-flex items-center gap-2 rounded-pill p-0.5 pr-1.5 transition-colors hover:bg-surface-muted"
        >
          <Avatar name={user.name} src={user.avatarUrl} size="sm" />
          <Icon
            name="chevronDown"
            size="sm"
            className={`hidden text-fg-subtle transition-transform sm:block ${open ? 'rotate-180' : ''}`}
          />
        </button>
      )}
    />
  );
}
