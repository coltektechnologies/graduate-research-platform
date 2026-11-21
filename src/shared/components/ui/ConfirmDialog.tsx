import type { ReactNode } from 'react';
import type { IconName } from '@/shared/components/icons';
import { Button } from './Button';
import { UI_TEXT } from './config';
import { Dialog } from './Dialog';
import { IconTile } from './IconTile';
import { Panel } from './Panel';
import { TONE_ICON, type BadgeTone, type ButtonVariant, type PanelTone } from './variants';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  /** Called when the main action is pressed. Hide this to show only custom actions. */
  onConfirm?: () => void;
  title: ReactNode;
  description?: ReactNode;
  /** Tone of the icon tile. */
  tone?: BadgeTone;
  icon?: IconName;
  /** Lines shown in the tinted summary box. */
  summary?: ReactNode;
  summaryTone?: PanelTone;
  confirmLabel?: string;
  confirmVariant?: ButtonVariant;
  cancelLabel?: string;
  /** Hide the cancel button for one-way notices. */
  hideCancel?: boolean;
  pending?: boolean;
  confirmDisabled?: boolean;
  /** Replaces the default action row. */
  actions?: ReactNode;
  /** Extra content, such as a reason field, shown under the summary. */
  children?: ReactNode;
  /** Put the actions on the left for single-action notices. */
  actionsAlign?: 'start' | 'end';
}

/** Confirmation and notice dialog with an icon tile, summary box and actions. */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  tone = 'warning',
  icon,
  summary,
  summaryTone = 'neutral',
  confirmLabel = UI_TEXT.confirm,
  confirmVariant = 'primary',
  cancelLabel = UI_TEXT.cancel,
  hideCancel = false,
  pending = false,
  confirmDisabled = false,
  actions,
  children,
  actionsAlign = 'end',
}: ConfirmDialogProps) {
  const footer = actions ?? (
    <>
      {!hideCancel && (
        <Button variant="secondary" onClick={onClose} disabled={pending}>
          {cancelLabel}
        </Button>
      )}
      {onConfirm && (
        <Button variant={confirmVariant} onClick={onConfirm} loading={pending} disabled={confirmDisabled}>
          {confirmLabel}
        </Button>
      )}
    </>
  );

  return (
    <Dialog
      open={open}
      onClose={pending ? () => undefined : onClose}
      showClose={false}
      title={
        <span className="flex items-center gap-4">
          <IconTile icon={icon ?? TONE_ICON[tone]} tone={tone} className="animate-check" />
          <span>{title}</span>
        </span>
      }
      footer={<div className={actionsAlign === 'start' ? 'flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-start' : 'contents'}>{footer}</div>}
    >
      <div className="flex flex-col gap-4">
        {description && <p className="type-body text-fg-muted">{description}</p>}
        {summary && (
          <Panel tone={summaryTone} size="sm" className="items-start text-fg">
            <div className="flex flex-col gap-1 type-label text-fg">{summary}</div>
          </Panel>
        )}
        {children}
      </div>
    </Dialog>
  );
}
