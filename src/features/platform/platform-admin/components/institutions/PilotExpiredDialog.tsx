import { useNavigate } from 'react-router-dom';
import { Button, ConfirmDialog } from '@/shared/components/ui';
import { DECISION_TEXT } from '@/features/platform/platform-admin/content/institutions';
import type { PlatformAdminLinks } from '@/features/platform/platform-admin/types';

const TEXT = DECISION_TEXT.modal;

export interface PilotExpiredDialogProps {
  open: boolean;
  onClose: () => void;
  institutionId: string;
  shortName: string;
  links: PlatformAdminLinks;
}

/** Asks for one explicit lifecycle decision on an expired pilot. */
export function PilotExpiredDialog({ open, onClose, institutionId, shortName, links }: PilotExpiredDialogProps) {
  const navigate = useNavigate();
  const go = (path: string) => {
    onClose();
    void navigate(path);
  };

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      tone="danger"
      title={TEXT.title}
      description={TEXT.description(shortName)}
      summary={TEXT.summary.map((line) => (
        <span key={line}>{line}</span>
      ))}
      actionsAlign="start"
      actions={
        <>
          <Button onClick={() => go(links.convertPilot(institutionId))}>{TEXT.convert}</Button>
          <Button variant="secondary" onClick={() => go(links.pilotDecision(institutionId))}>
            {TEXT.extend}
          </Button>
          <Button variant="danger" onClick={() => go(links.closure(institutionId))}>
            {TEXT.end}
          </Button>
        </>
      }
    />
  );
}
