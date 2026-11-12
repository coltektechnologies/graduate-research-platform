/**
 * Component variant maps — the single place component styling options are defined.
 * Kept separate from components so constants can be shared (and Fast Refresh stays intact).
 * Every class resolves to a design token from shared/styles/global.css.
 */
import { cn } from '@/shared/utils/cn';

/** Figma "Button": primary · secondary · subtle · danger (each with a disabled state). */
export const BUTTON_VARIANTS = {
  primary:
    'bg-primary text-primary-fg border-transparent hover:bg-primary-hover disabled:bg-surface-muted disabled:text-fg-subtle',
  secondary:
    'bg-surface text-fg border-border hover:bg-surface-muted hover:border-border-strong disabled:bg-surface-muted disabled:text-fg-subtle disabled:border-border',
  subtle:
    'bg-primary-soft text-primary border-transparent hover:bg-[color-mix(in_srgb,var(--rts-color-primary)_16%,var(--rts-color-surface))] disabled:bg-surface-muted/60 disabled:text-fg-subtle',
  danger:
    'bg-danger-soft text-danger border-danger hover:bg-[color-mix(in_srgb,var(--rts-color-danger)_16%,var(--rts-color-surface))] disabled:bg-surface-muted disabled:text-fg-subtle disabled:border-border',
  ghost:
    'bg-transparent text-fg-muted border-transparent hover:bg-surface-muted hover:text-fg disabled:text-fg-subtle',
} as const;

export const BUTTON_SIZES = {
  sm: 'h-control-sm px-3 text-caption gap-1.5',
  md: 'h-control px-4 text-body gap-2',
  lg: 'h-control-lg px-5 text-body-lg gap-2',
  icon: 'size-control p-0',
} as const;

export const buttonClasses = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
}: ButtonClassOptions) =>
  cn(
    'inline-flex select-none items-center justify-center whitespace-nowrap rounded-sm border font-medium',
    'transition-colors duration-150 ease-standard disabled:cursor-not-allowed',
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
    fullWidth && 'w-full',
    className,
  );

/** Figma "Status Badge" — semantic status language. */
export const BADGE_TONES = {
  info: 'bg-info-soft text-info',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-neutral-soft text-neutral',
} as const;

export const BADGE_SIZES = {
  sm: 'h-5 px-2 text-micro',
  md: 'h-6 px-2.5 text-caption',
  lg: 'h-7 px-3 text-caption',
} as const;

/**
 * Domain status → tone mapping. Features add their own statuses here so
 * the same word always renders with the same colour across the product.
 */
export const STATUS_TONE_MAP: Record<string, BadgeTone> = {
  information: 'info',
  in_review: 'info',
  submitted: 'info',
  approved: 'success',
  completed: 'success',
  passed: 'success',
  due_soon: 'warning',
  pending: 'warning',
  corrections: 'warning',
  overdue: 'danger',
  blocked: 'danger',
  rejected: 'danger',
  draft: 'neutral',
  archived: 'neutral',
};

export const toneForStatus = (status: string): BadgeTone =>
  STATUS_TONE_MAP[status.toLowerCase().replace(/[\s/-]+/g, '_')] ?? 'neutral';

export const AVATAR_SIZES = {
  xs: 'size-6 text-micro',
  sm: 'size-8 text-micro',
  md: 'size-10 text-caption',
  lg: 'size-12 text-body',
  xl: 'size-16 text-section',
} as const;

export const CARD_PADDING = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
} as const;

export const DIALOG_SIZES = {
  sm: 'max-w-[400px]',
  md: 'max-w-[520px]',
  lg: 'max-w-[720px]',
} as const;

/** Shared control styling for Input and Select (Figma "Input" states). */
export const CONTROL_SIZES = {
  sm: 'h-control-sm text-caption px-3',
  md: 'h-control text-body px-3.5',
  lg: 'h-control-lg text-body-lg px-4',
} as const;

export const controlClasses = (size: ControlSize, invalid: boolean) =>
  cn(
    'w-full rounded-sm border bg-surface text-fg placeholder:text-fg-subtle',
    'transition-[border-color,box-shadow] duration-150 ease-standard',
    'focus:outline-none focus-visible:outline-none',
    'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-fg-subtle',
    invalid
      ? 'border-danger focus:shadow-[0_0_0_1px_var(--rts-color-danger)]'
      : 'border-border hover:border-border-strong focus:border-primary focus:shadow-[0_0_0_1px_var(--rts-color-primary)] disabled:hover:border-border',
    CONTROL_SIZES[size],
  );

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;
export type ButtonSize = keyof typeof BUTTON_SIZES;
export type BadgeTone = keyof typeof BADGE_TONES;
export type BadgeSize = keyof typeof BADGE_SIZES;
export type AvatarSize = keyof typeof AVATAR_SIZES;
export type CardPadding = keyof typeof CARD_PADDING;
export type DialogSize = keyof typeof DIALOG_SIZES;
export type ControlSize = keyof typeof CONTROL_SIZES;

export interface ButtonClassOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}
