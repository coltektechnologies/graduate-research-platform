import type { Tone } from '@/features/platform/website/types';

/** Soft tile behind an icon. */
export const TONE_TILE: Record<Tone, string> = {
  blue: 'bg-info-soft text-info',
  teal: 'bg-accent-soft text-accent',
  violet: 'bg-violet-soft text-primary',
  amber: 'bg-warning-soft text-warning',
  green: 'bg-success-soft text-success',
  slate: 'bg-neutral-soft text-neutral',
};

/** Chip with readable text. */
export const TONE_CHIP: Record<Tone, string> = {
  blue: 'bg-info-soft text-info',
  teal: 'bg-accent-soft text-fg',
  violet: 'bg-violet-soft text-primary',
  amber: 'bg-warning-soft text-warning',
  green: 'bg-success-soft text-success',
  slate: 'bg-neutral-soft text-fg-muted',
};

/** Solid fill for dots, bars and numbered circles. */
export const TONE_SOLID: Record<Tone, string> = {
  blue: 'bg-primary',
  teal: 'bg-accent',
  violet: 'bg-illus-violet',
  amber: 'bg-warning',
  green: 'bg-success',
  slate: 'bg-neutral',
};
