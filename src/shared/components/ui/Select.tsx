import { useId, type ReactNode, type Ref, type SelectHTMLAttributes } from 'react';
import { Icon } from '@/shared/components/icons';
import { cn } from '@/shared/utils/cn';
import { Field } from './Field';
import { controlClasses, type ControlSize } from './variants';

export interface SelectOption<V extends string = string> {
  value: V;
  label: string;
  disabled?: boolean;
}

export interface SelectProps<V extends string = string>
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  options: readonly SelectOption<V>[];
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  placeholder?: string;
  size?: ControlSize;
  containerClassName?: string;
  ref?: Ref<HTMLSelectElement>;
}

/** Native select styled as a Figma "Input" — accessible and mobile-friendly by default. */
export function Select<V extends string = string>({
  id,
  options,
  label,
  hint,
  error,
  placeholder,
  size = 'lg',
  required,
  className,
  containerClassName,
  defaultValue,
  value,
  ref,
  ...rest
}: SelectProps<V>) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const invalid = Boolean(error);
  const isControlled = value !== undefined;

  return (
    <Field id={selectId} label={label} hint={hint} error={error} required={required} className={containerClassName}>
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={error || hint ? `${selectId}-message` : undefined}
          className={cn(controlClasses(size, invalid), 'cursor-pointer appearance-none pr-10', className)}
          {...(isControlled ? { value } : { defaultValue: defaultValue ?? (placeholder ? '' : undefined) })}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon
          name="chevronDown"
          size="sm"
          className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-fg-subtle"
        />
      </div>
    </Field>
  );
}
