import { Card } from '@/shared/components/ui';
import { useSecondsLeft } from '@/shared/hooks/useSecondsLeft';
import { cn } from '@/shared/utils/cn';
import { PLATFORM_VIEW_TEXT } from './content';

const TEXT = PLATFORM_VIEW_TEXT.session;
const LOW_TIME_RATIO = 0.2;

export interface SessionCountdownProps {
  expiresAt: string | null;
  durationMinutes: number;
  /** Current time source. */
  clock: () => Date;
  /** Called once when the time runs out. */
  onExpire?: () => void;
  className?: string;
}

/** Remaining time of a scoped support session with a draining bar. */
export function SessionCountdown({ expiresAt, durationMinutes, clock, onExpire, className }: SessionCountdownProps) {
  const seconds = useSecondsLeft(expiresAt, clock, onExpire);
  const total = durationMinutes * 60;
  const ratio = total > 0 ? seconds / total : 0;
  const low = ratio < LOW_TIME_RATIO;

  return (
    <Card className={cn('flex flex-col gap-3 self-start', low ? 'border-warning/30 bg-warning-soft' : 'border-success/20 bg-success-soft', className)}>
      <p className="type-label text-fg-muted">{seconds > 0 ? TEXT.remaining : TEXT.ended}</p>
      <p aria-live="polite" className={cn('type-page-title tabular-nums', low ? 'text-warning' : 'text-success')}>
        {TEXT.clock(Math.floor(seconds / 60), seconds % 60)}
      </p>
      <div className="h-2 overflow-hidden rounded-pill bg-surface">
        <div
          className={cn('h-full rounded-pill transition-[width] duration-1000 ease-linear', low ? 'bg-warning' : 'bg-success')}
          style={{ width: `${Math.min(100, ratio * 100)}%` }}
        />
      </div>
    </Card>
  );
}
