import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import { Icon, type IconName } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import { Field } from './Field';
import { controlClasses, type ControlSize } from './variants';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: ReactNode;
  hint?: ReactNode;
  /** Error message — also switches the control to its error state. */
  error?: ReactNode;
  size?: ControlSize;
  leftIcon?: IconName;
  containerClassName?: string;
  ref?: Ref<HTMLInputElement>;
}

/** Figma "Input": default · focus · error · disabled. */
export function Input({
  id,
  label,
  hint,
  error,
  size = 'lg',
  leftIcon,
  required,
  className,
  containerClassName,
  ref,
  ...rest
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const invalid = Boolean(error);

  return (
    <Field id={inputId} label={label} hint={hint} error={error} required={required} className={containerClassName}>
      <div className="relative">
        {leftIcon && (
          <Icon
            name={leftIcon}
            size="sm"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-fg-subtle"
          />
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={error || hint ? `${inputId}-message` : undefined}
          className={cn(controlClasses(size, invalid), leftIcon && 'pl-10', className)}
          {...rest}
        />
      </div>
    </Field>
  );
}
