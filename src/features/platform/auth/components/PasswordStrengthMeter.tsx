import { cn } from '@/shared/utils/cn';
import { AUTH_TEXT } from '../content/auth';
import type { PasswordStrength } from '../types';

const BAR_TONES = ['bg-border', 'bg-danger', 'bg-warning', 'bg-info', 'bg-success'] as const;
const TEXT_TONES = ['text-fg-subtle', 'text-danger', 'text-warning', 'text-info', 'text-success'] as const;

/** Four-segment strength bar with its label. */
export function PasswordStrengthMeter({ score }: PasswordStrength) {
  return (
    <div className="flex flex-col gap-2 rounded-md border border-border bg-surface-muted p-4">
      <div className="flex items-center justify-between text-caption">
        <span className="text-fg-muted">{AUTH_TEXT.createPassword.strengthLabel}</span>
        <span aria-live="polite" className={cn('font-semibold transition-colors', TEXT_TONES[score])}>
          {AUTH_TEXT.strength[score]}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              'h-1.5 origin-left rounded-pill transition-colors duration-300',
              segment <= score ? BAR_TONES[score] : 'bg-border',
              segment <= score && 'animate-grow-x',
            )}
          />
        ))}
      </div>
    </div>
  );
}
