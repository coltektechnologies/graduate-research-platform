import { useId, type ReactNode, type Ref, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/shared/utils/cn';
import { Field } from './Field';
import { controlClasses } from './variants';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  containerClassName?: string;
  ref?: Ref<HTMLTextAreaElement>;
}

/** Multi-line text input with label, hint and error states. */
export function Textarea({ id, label, hint, error, required, rows = 3, className, containerClassName, ref, ...rest }: TextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;
  const invalid = Boolean(error);

  return (
    <Field id={textareaId} label={label} hint={hint} error={error} required={required} className={containerClassName}>
      <textarea
        ref={ref}
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={invalid || undefined}
        aria-describedby={error || hint ? `${textareaId}-message` : undefined}
        className={cn(controlClasses('md', invalid), 'h-auto resize-y py-2.5', className)}
        {...rest}
      />
    </Field>
  );
}
