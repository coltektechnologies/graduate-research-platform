/**
 * Component variant maps — the single place component styling options are defined.
 * Kept separate from components so constants can be shared (and Fast Refresh stays intact).
 * Every class resolves to a design token from shared/styles/global.css.
 */
import { cn } from '@/shared/utils/cn';

/** Button styles. Each has a disabled state. */
export const BUTTON_VARIANTS = {
  primary:
    'bg-primary text-primary-fg border-transparent hover:bg-primary-hover disabled:bg-surface-muted disabled:text-fg-subtle',
  secondary:
    'bg-surface text-fg border-border hover:bg-surface-muted hover:border-border-strong disabled:bg-surface-muted disabled:text-fg-subtle disabled:border-border',
  subtle:
    'bg-primary-soft text-primary border-transparent hover:bg-[color-mix(in_srgb,var(--color-primary)_16%,var(--color-surface))] disabled:bg-surface-muted/60 disabled:text-fg-subtle',
  danger:
    'bg-danger-soft text-danger border-danger hover:bg-[color-mix(in_srgb,var(--color-danger)_16%,var(--color-surface))] disabled:bg-surface-muted disabled:text-fg-subtle disabled:border-border',
  ghost:
    'bg-transparent text-fg-muted border-transparent hover:bg-surface-muted hover:text-fg disabled:text-fg-subtle',
} as const;

export const BUTTON_SIZES = {
  sm: 'h-control-sm px-3 type-button gap-1.5',
  md: 'h-control px-4 type-button gap-2',
  lg: 'h-control-lg px-5 type-button gap-2',
  icon: 'size-control p-0',
} as const;

export const buttonClasses = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
}: ButtonClassOptions) =>
  cn(
    'inline-flex select-none items-center justify-center whitespace-nowrap rounded-sm border',
    'transition-colors duration-150 ease-standard disabled:cursor-not-allowed',
    BUTTON_VARIANTS[variant],
    BUTTON_SIZES[size],
    fullWidth && 'w-full',
    className,
  );

/** Status badge colours. */
export const BADGE_TONES = {
  info: 'bg-info-soft text-info',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-neutral-soft text-neutral',
} as const;

export const BADGE_SIZES = {
  sm: 'h-5 px-2 type-caption',
  md: 'h-6 px-2.5 type-label',
  lg: 'h-7 px-3 type-label',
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
  // Platform and administration
  active: 'success',
  healthy: 'success',
  operational: 'success',
  configured: 'success',
  complete: 'success',
  resolved: 'success',
  enabled: 'success',
  granted: 'success',
  assigned: 'success',
  current: 'success',
  verified: 'success',
  pilot: 'info',
  upcoming: 'info',
  open: 'info',
  invited: 'info',
  sent: 'info',
  onboarding: 'info',
  authorized: 'info',
  read_only: 'info',
  ending_soon: 'warning',
  decision_required: 'warning',
  degraded: 'warning',
  in_progress: 'warning',
  waiting: 'warning',
  attention: 'warning',
  needs_action: 'warning',
  pending_approval: 'warning',
  invitation_pending: 'warning',
  high_priority: 'warning',
  suspended: 'danger',
  expired: 'danger',
  escalated: 'danger',
  outage: 'danger',
  closed: 'neutral',
  deactivated: 'neutral',
  revoked: 'neutral',
  not_assigned: 'neutral',
  disabled: 'neutral',
  inactive: 'neutral',
  ended: 'neutral',
  lifecycle: 'info',
  support: 'info',
  security: 'danger',
  config: 'neutral',
  user: 'neutral',
};

export const toneForStatus = (status: string): BadgeTone =>
  STATUS_TONE_MAP[status.toLowerCase().replace(/[\s/-]+/g, '_')] ?? 'neutral';

/** Tinted panels for notices, summaries and banners. */
export const PANEL_TONES = {
  info: 'bg-info-soft border-info/20',
  success: 'bg-success-soft border-success/20',
  warning: 'bg-warning-soft border-warning/25',
  danger: 'bg-danger-soft border-danger/25',
  neutral: 'bg-surface-muted border-border',
} as const;

/** Text colour for each tone. */
export const TONE_TEXT = {
  info: 'text-info',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  neutral: 'text-fg',
} as const;

/** Icon for each tone. */
export const TONE_ICON = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  neutral: 'info',
} as const;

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

/** Length of the dialog exit animation in ms. Matches --animate-pop-out. */
export const DIALOG_EXIT_MS = 160;

export const DIALOG_SIZES = {
  sm: 'max-w-[400px]',
  md: 'max-w-[520px]',
  lg: 'max-w-[720px]',
} as const;

/** Shared control styling for Input, Select and Textarea. */
export const CONTROL_SIZES = {
  sm: 'h-control-sm type-body px-3',
  md: 'h-control type-body px-3.5',
  lg: 'h-control-lg type-body px-4',
} as const;

export const controlClasses = (size: ControlSize, invalid: boolean) =>
  cn(
    'w-full rounded-sm border bg-surface text-fg placeholder:text-fg-subtle',
    'transition-[border-color,box-shadow] duration-150 ease-standard',
    'focus:outline-none focus-visible:outline-none',
    'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-fg-subtle',
    invalid
      ? 'border-danger focus:shadow-[0_0_0_1px_var(--color-danger)]'
      : 'border-border hover:border-border-strong focus:border-primary focus:shadow-[0_0_0_1px_var(--color-primary)] disabled:hover:border-border',
    CONTROL_SIZES[size],
  );

export type ButtonVariant = keyof typeof BUTTON_VARIANTS;
export type ButtonSize = keyof typeof BUTTON_SIZES;
export type BadgeTone = keyof typeof BADGE_TONES;
export type BadgeSize = keyof typeof BADGE_SIZES;
export type AvatarSize = keyof typeof AVATAR_SIZES;
export type CardPadding = keyof typeof CARD_PADDING;
export type DialogSize = keyof typeof DIALOG_SIZES;
export type PanelTone = keyof typeof PANEL_TONES;
export type ControlSize = keyof typeof CONTROL_SIZES;

export interface ButtonClassOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}
