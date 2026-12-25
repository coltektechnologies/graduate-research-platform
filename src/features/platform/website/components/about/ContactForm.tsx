import { useId, useState, type FormEvent } from 'react';
import { Button, Field, Input, Select, controlClasses, type SelectOption } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { cn } from '@/shared/utils/cn';
import { isEmail } from '@/shared/utils/email';
import { sendEnquiry } from '@/features/platform/website/api/sendEnquiry';

export interface ContactFormContent {
  roles: SelectOption[];
  submitLabel: string;
  successTitle: string;
  successText: string;
  errorTitle: string;
  /** Shown when the enquiry could not be sent. */
  failedTitle: string;
  /** Used when the mail service refuses without saying why. */
  failedText: string;
  networkText: string;
  /** Shown when no access key is set for this build. */
  unavailableText: string;
}

const EMPTY = { name: '', institution: '', email: '', role: '', message: '' };
type Values = typeof EMPTY;
type Errors = Partial<Record<keyof Values, string>>;

const validate = (values: Values): Errors => {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = 'Enter your name.';
  if (!values.institution.trim()) errors.institution = 'Enter your institution.';
  if (!isEmail(values.email)) errors.email = 'Enter a valid email address.';
  if (!values.role) errors.role = 'Choose your role.';
  return errors;
};

/** Enquiry form. Checks the fields, emails the enquiry to the Gale inbox, then confirms with a toast. */
export function ContactForm({ content }: { content: ContactFormContent }) {
  const toast = useToast();
  const messageId = useId();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  // Spam trap: people never see this field, bots tend to fill it.
  const [trap, setTrap] = useState('');

  const update = (key: keyof Values) => (value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      toast.error(content.errorTitle);
      return;
    }
    setSending(true);
    const role = content.roles.find((option) => option.value === values.role)?.label ?? values.role;
    const result = await sendEnquiry({ ...values, role }, { isBot: trap !== '' });
    setSending(false);
    if (result.ok) {
      setValues(EMPTY);
      toast.success(content.successTitle, content.successText);
    } else if (result.reason === 'rejected') {
      toast.error(content.failedTitle, result.message ?? content.failedText);
    } else if (result.reason === 'network') {
      toast.error(content.failedTitle, content.networkText);
    } else {
      toast.error(content.failedTitle, content.unavailableText);
    }
  };

  return (
    <form noValidate onSubmit={(event) => void onSubmit(event)} className="relative flex flex-col gap-4">
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          Leave this empty
          <input type="text" name="botcheck" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
        </label>
      </div>
      <div className="grid gap-4">
        <Input label="Name" required value={values.name} error={errors.name} onChange={(e) => update('name')(e.target.value)} placeholder="Your full name" />
        <Input label="Institution" required value={values.institution} error={errors.institution} onChange={(e) => update('institution')(e.target.value)} placeholder="University or college" />
        <Input label="Email" type="email" required value={values.email} error={errors.email} onChange={(e) => update('email')(e.target.value)} placeholder="name@university.edu" />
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
      <Button type="submit" size="lg" loading={sending} className="w-full sm:w-fit">
        {content.submitLabel}
      </Button>
    </form>
  );
}
