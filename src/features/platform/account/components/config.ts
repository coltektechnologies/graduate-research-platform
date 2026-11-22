import type { IconName } from '@/shared/components/icons';
import type { ThemePreference } from '@/shared/hooks/useTheme';

/** Theme choices in the order they are shown. */
export const THEME_OPTIONS: readonly { value: ThemePreference; icon: IconName }[] = [
  { value: 'light', icon: 'themeLight' },
  { value: 'dark', icon: 'themeDark' },
  { value: 'system', icon: 'themeSystem' },
];
