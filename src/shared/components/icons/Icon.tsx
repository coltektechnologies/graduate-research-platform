import type { SVGProps } from 'react';
import { cn } from '@/shared/utils/cn';
import { ICON_SIZES, ICON_STROKE, type IconSize } from './config';
import { ICONS, type IconName } from './registry';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'ref'> {
  name: IconName;
  size?: IconSize;
  /** Accessible label. Omit for decorative icons (hidden from assistive tech). */
  label?: string;
}

/** Renders any registered icon with consistent size, stroke and alignment. */
export function Icon({ name, size = 'md', label, className, ...rest }: IconProps) {
  const Glyph = ICONS[name];
  const px = ICON_SIZES[size];

  return (
    <Glyph
      size={px}
      width={px}
      height={px}
      strokeWidth={ICON_STROKE}
      className={cn('shrink-0', className)}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? 'img' : undefined}
      focusable="false"
      {...rest}
    />
  );
}
