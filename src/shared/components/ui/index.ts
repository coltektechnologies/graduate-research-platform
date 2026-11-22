/**
 * Shared UI kit. Import from '@/shared/components/ui'.
 * Every component uses the tokens in shared/styles/global.css.
 * Variant and size options live in ./variants.ts.
 */
export { Accordion, type AccordionItem, type AccordionProps } from './Accordion';
export { Avatar, type AvatarProps } from './Avatar';
export { Button, type ButtonProps } from './Button';
export { Card, CardHeader, type CardHeaderProps, type CardProps } from './Card';
export { ChoiceCard, type ChoiceCardProps } from './ChoiceCard';
export { UI_TEXT } from './config';
export { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog';
export { ConflictDialog, type ConflictDialogProps, type ConflictDialogText } from './ConflictDialog';
export { DescriptionList, type DescriptionItem, type DescriptionListProps } from './DescriptionList';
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
export { IconTile, type IconTileProps } from './IconTile';
export { IdentityBlock, type IdentityBlockProps } from './IdentityBlock';
export { Input, type InputProps } from './Input';
export { ListRow, type ListRowProps } from './ListRow';
export { MetricCard, type MetricCardProps, type TrendDirection } from './MetricCard';
export { PageHeader, type Breadcrumb, type PageHeaderProps } from './PageHeader';
export { Pagination, type PaginationProps } from './Pagination';
export { Panel, type PanelProps } from './Panel';
export { PasswordInput, type PasswordInputProps } from './PasswordInput';
export { PasswordStrengthMeter, type PasswordStrengthMeterProps } from './PasswordStrengthMeter';
export { PersonRow, type PersonRowProps } from './PersonRow';
export { QueryView, type QueryViewProps } from './QueryView';
export { SegmentedControl, type SegmentedControlProps, type SegmentOption } from './SegmentedControl';
export { Select, type SelectChangeEvent, type SelectOption, type SelectProps } from './Select';
export { SidebarNavItem, type SidebarNavItemProps } from './SidebarNavItem';
export { Skeleton, SkeletonCards, SkeletonDetail, SkeletonList, type SkeletonListProps, type SkeletonProps } from './Skeleton';
export {
  EmptyState,
  ErrorState,
  StateMessage,
  type EmptyStateProps,
  type ErrorStateProps,
  type StateMessageProps,
} from './StateMessage';
export { StatusBadge, type StatusBadgeProps } from './StatusBadge';
export { StepList, type StepItem, type StepListProps } from './StepList';
export { Switch, type SwitchProps } from './Switch';
export { Table, type TableColumn, type TableProps } from './Table';
export { Tabs, type TabItem, type TabsProps } from './Tabs';
export { Textarea, type TextareaProps } from './Textarea';
export { Timeline, type TimelineEntry, type TimelineProps } from './Timeline';
export { Toaster, type ToasterProps } from './Toast';
export { ValueCompare, type ValueCompareProps } from './ValueCompare';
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
  DIALOG_EXIT_MS,
  DIALOG_SIZES,
  PANEL_TONES,
  STATUS_TONE_MAP,
  TONE_ICON,
  TONE_TEXT,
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
  type PanelTone,
} from './variants';
