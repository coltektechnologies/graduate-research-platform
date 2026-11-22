import { Icon, type IconName } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import { BADGE_TONES, type BadgeTone } from './variants';

export interface IconTileProps {
  icon: IconName;
  tone?: BadgeTone;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const TILE_SIZES = {
  sm: 'size-8 rounded-xs',
  md: 'size-10 rounded-sm',
  lg: 'size-12 rounded-md',
} as const;

/** Square tile with a tinted background and an icon. */
export function IconTile({ icon, tone = 'info', size = 'md', className }: IconTileProps) {
  return (
    <span aria-hidden="true" className={cn('inline-flex shrink-0 items-center justify-center', BADGE_TONES[tone], TILE_SIZES[size], className)}>
      <Icon name={icon} size={size === 'lg' ? 'lg' : 'md'} />
    </span>
  );
}
