import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cn } from '@/shared/utils/cn';
import { Button } from './Button';
import { DIALOG_EXIT_MS, DIALOG_SIZES, type DialogSize } from './variants';

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Action row, usually Cancel then the confirm action. */
  footer?: ReactNode;
  size?: DialogSize;
  /** Set false for confirmations that must be answered explicitly. */
  dismissible?: boolean;
  /** Show the close button in the corner. */
  showClose?: boolean;
  className?: string;
}

/**
 * Modal dialog built on the native <dialog> element: focus trapping, Esc handling
 * and the top layer come from the browser. On mobile it docks to the bottom edge.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  dismissible = true,
  showClose = true,
  className,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  // Opens immediately; closes after the exit animation has played.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      delete dialog.dataset.closing;
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (!dialog.open) return;
    dialog.dataset.closing = 'true';
    const timer = window.setTimeout(() => {
      dialog.close();
      delete dialog.dataset.closing;
    }, DIALOG_EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Clicking the backdrop closes the dialog. Esc and the close button cover keyboard users.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || !dismissible) return;
    const onBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) onClose();
    };
    dialog.addEventListener('click', onBackdropClick);
    return () => dialog.removeEventListener('click', onBackdropClick);
  }, [dismissible, onClose]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      className={cn(
        'm-0 mt-auto w-full max-w-none rounded-t-lg border border-border bg-surface p-0 text-fg shadow-lg',
        'sm:m-auto sm:w-[calc(100%-2rem)] sm:rounded-lg',
        'open:animate-pop-in backdrop:animate-fade-in',
        'data-[closing=true]:animate-pop-out data-[closing=true]:backdrop:animate-fade-out',
        DIALOG_SIZES[size],
        className,
      )}
    >
      <div className="flex flex-col gap-5 p-6">
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 id={titleId} className="type-section text-fg">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="type-body text-fg-muted">
                {description}
              </p>
            )}
          </div>
          {dismissible && showClose && (
            <Button variant="ghost" size="icon" leftIcon="close" aria-label="Close dialog" onClick={onClose} className="-mt-1 -mr-2 size-control-sm" />
          )}
        </header>
        {children && <div className="type-body text-fg">{children}</div>}
        {footer && <footer className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</footer>}
      </div>
    </dialog>
  );
}
