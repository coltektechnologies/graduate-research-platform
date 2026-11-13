/**
 * Shared UI kit — import from '@/shared/components/ui'.
 * Every component consumes design tokens from shared/styles/global.css;
 * variant/size options live in ./variants.ts.
 */
export { Avatar, type AvatarProps } from './Avatar';
export { Button, type ButtonProps } from './Button';
export { Card, CardHeader, type CardHeaderProps, type CardProps } from './Card';
export { Dialog, type DialogProps } from './Dialog';
export {
  Dropdown,
  type DropdownItem,
  type DropdownProps,
  type DropdownSection,
  type DropdownTriggerProps,
} from './Dropdown';
export { Field, type FieldProps } from './Field';
export { FileRow, type FileRowProps } from './FileRow';
export { IdentityBlock, type IdentityBlockProps } from './IdentityBlock';
export { Input, type InputProps } from './Input';
export { MetricCard, type MetricCardProps, type TrendDirection } from './MetricCard';
export { PageHeader, type Breadcrumb, type PageHeaderProps } from './PageHeader';
export { Pagination, type PaginationProps } from './Pagination';
export { PersonRow, type PersonRowProps } from './PersonRow';
export { Select, type SelectOption, type SelectProps } from './Select';
export { SidebarNavItem, type SidebarNavItemProps } from './SidebarNavItem';
export { StatusBadge, type StatusBadgeProps } from './StatusBadge';
export { Table, type TableColumn, type TableProps } from './Table';
export { Tabs, type TabItem, type TabsProps } from './Tabs';
export { Toaster, type ToasterProps } from './Toast';
export {
  AVATAR_SIZES,
  BADGE_SIZES,
  BADGE_TONES,
  BUTTON_SIZES,
  BUTTON_VARIANTS,
  buttonClasses,
  CARD_PADDING,
  CONTROL_SIZES,
  controlClasses,
  DIALOG_SIZES,
  STATUS_TONE_MAP,
  toneForStatus,
  type AvatarSize,
  type BadgeSize,
  type BadgeTone,
  type ButtonClassOptions,
  type ButtonSize,
  type ButtonVariant,
  type CardPadding,
  type ControlSize,
  type DialogSize,
} from './variants';
