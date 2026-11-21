import { useNavigate } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { Icon } from '@/shared/components/icons';
import { Avatar, Dropdown } from '@/shared/components/ui';
import { useSession } from '@/shared/hooks/useSession';
import { useTheme } from '@/shared/hooks/useTheme';
import { SHELL_TEXT } from './content';
import { helpPathForRole } from './navigation';

const TEXT = SHELL_TEXT.accountMenu;

/** Account menu in the top bar. */
export function AccountMenu() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user, signOut } = useSession();
  if (!user) return null;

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
            { id: 'profile', label: TEXT.profile, icon: 'user', onSelect: () => void navigate(PATHS.account.profile) },
            { id: 'settings', label: TEXT.settings, icon: 'settings', onSelect: () => void navigate(PATHS.account.security) },
            {
              id: 'theme',
              label: theme === 'dark' ? TEXT.lightMode : TEXT.darkMode,
              icon: theme === 'dark' ? 'themeLight' : 'themeDark',
              onSelect: toggleTheme,
            },
            { id: 'help', label: TEXT.help, icon: 'helpSupport', onSelect: () => void navigate(helpPathForRole(user.role)) },
          ],
        },
        {
          id: 'dev',
          items: [{ id: 'switch-role', label: TEXT.switchRole, icon: 'swap', onSelect: () => void navigate(PATHS.platform.mockSession) }],
        },
        {
          id: 'session',
          items: [
            {
              id: 'sign-out',
              label: TEXT.signOut,
              icon: 'signOut',
              tone: 'danger',
              onSelect: () => {
                signOut();
                void navigate(PATHS.auth.signIn);
              },
            },
          ],
        },
      ]}
      trigger={({ triggerProps, open }) => (
        <button
          type="button"
          {...triggerProps}
          aria-label={TEXT.open}
          className="inline-flex items-center gap-2 rounded-pill p-0.5 pr-1.5 transition-colors hover:bg-surface-muted"
        >
          <Avatar name={user.name} src={user.avatarUrl} size="sm" />
          <Icon
            name="chevronDown"
            size="sm"
            className={`hidden text-fg-subtle transition-transform duration-200 sm:block ${open ? 'rotate-180' : ''}`}
          />
        </button>
      )}
    />
  );
}
