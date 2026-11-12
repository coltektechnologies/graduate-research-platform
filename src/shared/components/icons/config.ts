/** Icon sizes in px (Figma: 16 inline, 20 navigation, 24 feature). */
export const ICON_SIZES = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
} as const;

export const ICON_STROKE = 1.75;

export type IconSize = keyof typeof ICON_SIZES;
