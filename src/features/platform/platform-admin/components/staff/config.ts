import type { IconName } from '@/shared/components/icons';
import type { PlatformRole } from '@/shared/types/platform';

export const PLATFORM_ROLE_ICONS: Record<PlatformRole, IconName> = {
  PLATFORM_ADMIN: 'platform',
  PLATFORM_SUPPORT: 'support',
  OPERATIONS_VIEWER: 'view',
};
