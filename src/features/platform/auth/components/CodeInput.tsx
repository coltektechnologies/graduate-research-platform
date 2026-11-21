import { Input } from '@/shared/components/ui';
import { formatCode } from '../utils';

export interface CodeInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
}

/** Six-digit verification code field, formatted as "123 456". The wide digit spacing is intentional. */
export function CodeInput({ label, value, onChange, hint, error }: CodeInputProps) {
  return (
    <Input
      label={label}
      value={value}
      onChange={(event) => onChange(formatCode(event.target.value))}
      hint={hint}
      error={error}
      inputMode="numeric"
      autoComplete="one-time-code"
      placeholder="000 000"
      className="text-center font-semibold tracking-[0.4em] tabular-nums"
    />
  );
}
