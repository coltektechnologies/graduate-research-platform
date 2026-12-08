import { ConfirmDialog } from '@/shared/components/ui';
import { DEFENSE_TEXT } from '@/features/lifecycle/students/content';

const TEXT = DEFENSE_TEXT.blocked;

export interface GraduationBlockedDialogProps {
  open: boolean;
  onClose: () => void;
  blockers: string[];
  /** Opens the completion status, e.g. the Defense & completion section. */
  onViewStatus?: () => void;
}

/** Explains why graduation is not yet possible (Figma M06). */
export function GraduationBlockedDialog({ open, onClose, blockers, onViewStatus }: GraduationBlockedDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onConfirm={onViewStatus ?? onClose}
      tone="warning"
      icon="warning"
      title={TEXT.title}
      description={TEXT.description}
      summaryTone="warning"
      summary={
        <div className="flex flex-col gap-1">
          <p className="type-label text-fg">{TEXT.heading}</p>
          <ul className="list-disc pl-5 type-body text-fg">
            {blockers.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      }
      confirmLabel={onViewStatus ? TEXT.view : TEXT.close}
      hideCancel
    />
  );
}
