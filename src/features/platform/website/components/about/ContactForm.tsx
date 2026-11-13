import { useId, useState, type FormEvent } from 'react';
import { Button, Field, Input, Select, controlClasses, type SelectOption } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { cn } from '@/shared/utils/cn';

export interface ContactFormContent {
  roles: SelectOption[];
  submitLabel: string;
  successTitle: string;
  successText: string;
  errorTitle: string;
}

const EMPTY = { name: '', institution: '', email: '', role: '', message: '' };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Values = typeof EMPTY;
type Errors = Partial<Record<keyof Values, string>>;

const validate = (values: Values): Errors => {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = 'Enter your name.';
  if (!values.institution.trim()) errors.institution = 'Enter your institution.';
  if (!EMAIL_PATTERN.test(values.email)) errors.email = 'Enter a valid work email.';
  if (!values.role) errors.role = 'Choose your role.';
  return errors;
};

/** Enquiry form. Checks the fields, then confirms with a toast. Not yet connected to a backend. */
export function ContactForm({ content }: { content: ContactFormContent }) {
  const toast = useToast();
  const messageId = useId();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);

  const update = (key: keyof Values) => (value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      toast.error(content.errorTitle);
      return;
    }
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      setValues(EMPTY);
      toast.success(content.successTitle, content.successText);
    }, 700);
  };

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Name" required value={values.name} error={errors.name} onChange={(e) => update('name')(e.target.value)} placeholder="Your full name" />
        <Input label="Institution" required value={values.institution} error={errors.institution} onChange={(e) => update('institution')(e.target.value)} placeholder="University or college" />
        <Input label="Work email" type="email" required value={values.email} error={errors.email} onChange={(e) => update('email')(e.target.value)} placeholder="name@university.edu" />
        <Select label="Role" required placeholder="Select your role" options={content.roles} value={values.role} error={errors.role} onChange={(e) => update('role')(e.target.value)} />
      </div>
      <Field id={messageId} label="What would you like to discuss?">
        <textarea
          id={messageId}
          rows={4}
          value={values.message}
          onChange={(e) => update('message')(e.target.value)}
          placeholder="Tell us about your current process"
          className={cn(controlClasses('lg', false), 'h-auto min-h-28 resize-y py-3')}
        />
      </Field>
      <Button type="submit" size="lg" leftIcon="send" loading={sending} className="w-full sm:w-fit">
        {content.submitLabel}
      </Button>
    </form>
  );
}
