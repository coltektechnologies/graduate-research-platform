import { useId, useState, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import { UI_TEXT } from './config';
import { Field } from './Field';
import { controlClasses } from './variants';

export interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  containerClassName?: string;
  ref?: Ref<HTMLInputElement>;
}

/** Password field with a show and hide toggle. */
export function PasswordInput({ id, label, hint, error, required, className, containerClassName, ref, ...rest }: PasswordInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [visible, setVisible] = useState(false);
  const invalid = Boolean(error);

  return (
    <Field id={inputId} label={label} hint={hint} error={error} required={required} className={containerClassName}>
      <div className="relative">
        <Icon name="lock" size="sm" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-fg-subtle" />
        <input
          ref={ref}
          id={inputId}
          type={visible ? 'text' : 'password'}
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={error || hint ? `${inputId}-message` : undefined}
          className={cn(controlClasses('lg', invalid), 'pr-11 pl-10', className)}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? UI_TEXT.hidePassword : UI_TEXT.showPassword}
          aria-pressed={visible}
          className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-xs text-fg-subtle transition-colors hover:bg-surface-muted hover:text-fg"
        >
          <Icon name={visible ? 'eyeOff' : 'view'} size="sm" />
        </button>
      </div>
    </Field>
  );
}
