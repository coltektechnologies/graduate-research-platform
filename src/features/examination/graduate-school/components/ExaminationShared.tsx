import { useState, type ReactNode } from 'react';
import { ApiError, ENDPOINTS } from '@/shared/api';
import { humanise, useFileDownload } from '@/shared/components/lifecycle';
import { Button, ConfirmDialog, EmptyState, Input, StatusBadge } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { isEmail } from '@/shared/utils/email';
import { searchExaminers, type ExaminerChoice, type ExaminerSearch } from '../api/externalApi';
import { EXTERNAL_STATUS, EXTERNAL_TEXT } from '../content/external';
import { dateInput, errorText, useRetryKey, type useDeadlines } from './examinationHelpers';

/* Components shared by the external examination and correction screens. */

const TEXT = EXTERNAL_TEXT;

export function Status({ value }: { value: string }) {
  const known = EXTERNAL_STATUS[value];
  return <StatusBadge tone={known?.tone ?? 'neutral'}>{known?.label ?? humanise(value)}</StatusBadge>;
}


export function NotFound() {
  return <EmptyState icon="externalAssignments" title={TEXT.common.notFound} description={TEXT.common.notFoundText} />;
}


export function DeadlineFields({ deadlines }: { deadlines: ReturnType<typeof useDeadlines> }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input label={TEXT.common.responseDue} type="date" size="md" min={dateInput(1)} value={deadlines.response} onChange={(e) => deadlines.setResponse(e.target.value)} />
      <Input
        label={TEXT.common.reportDue}
        type="date"
        size="md"
        min={deadlines.response || dateInput(1)}
        value={deadlines.report}
        error={deadlines.valid ? undefined : TEXT.common.deadlinesError}
        onChange={(e) => deadlines.setReport(e.target.value)}
      />
    </div>
  );
}


export function ExaminerPicker({ institutionId, value, onChange }: { institutionId: string; value: ExaminerChoice; onChange: (next: ExaminerChoice) => void }) {
  const toast = useToast();
  const [term, setTerm] = useState('');
  const [results, setResults] = useState<ExaminerSearch | null>(null);
  const [searching, setSearching] = useState(false);

  const search = async () => {
    const q = term.trim();
    if (!q) return;
    setSearching(true);
    try {
      setResults(await searchExaminers(institutionId, isEmail(q) ? { email: q } : { q }));
      if (isEmail(q) && !value.email) onChange({ ...value, email: q });
    } catch (error) {
      toast.error(TEXT.picker.search, errorText(error));
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <form
        className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <Input label={TEXT.picker.search} size="md" placeholder={TEXT.picker.searchPlaceholder} value={term} onChange={(e) => setTerm(e.target.value)} />
        <Button type="submit" variant="secondary" loading={searching}>
          {TEXT.picker.searchAction}
        </Button>
      </form>
      {results && (
        <div className="flex flex-col gap-2">
          {results.contactMatch && <StatusBadge tone="success">{TEXT.picker.contactMatch}</StatusBadge>}
          {results.items.length === 0 ? (
            <p className="type-caption text-fg-muted">{TEXT.picker.noResults}</p>
          ) : (
            results.items.map((item) => {
              const selected = value.academicId === item.academicId;
              return (
                <div key={item.academicId} className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2">
                  <div className="min-w-0">
                    <p className="type-label text-fg">{item.displayName}</p>
                    <p className="type-caption text-fg-muted">{humanise(item.affiliation)}</p>
                  </div>
                  {item.eligibleFor.examination ? (
                    <Button
                      size="sm"
                      variant={selected ? 'primary' : 'secondary'}
                      onClick={() => onChange(selected ? { ...value, academicId: undefined } : { ...value, academicId: item.academicId, examinerName: item.displayName })}
                    >
                      {selected ? TEXT.picker.selected : TEXT.picker.select}
                    </Button>
                  ) : (
                    <StatusBadge tone="neutral">{TEXT.picker.notEligible}</StatusBadge>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
      {!value.academicId && <p className="type-label text-fg">{TEXT.picker.newTitle}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={TEXT.picker.name}
          size="md"
          value={value.examinerName}
          readOnly={Boolean(value.academicId)}
          onChange={(e) => onChange({ ...value, examinerName: e.target.value })}
        />
        <Input
          label={TEXT.picker.email}
          type="email"
          size="md"
          value={value.email}
          error={value.email.trim() !== '' && !isEmail(value.email.trim()) ? TEXT.picker.emailRequired : undefined}
          onChange={(e) => onChange({ ...value, email: e.target.value })}
        />
      </div>
      {value.academicId && (
        <Button variant="ghost" size="sm" className="self-start" onClick={() => onChange({ email: value.email, examinerName: '' })}>
          {TEXT.picker.clear}
        </Button>
      )}
    </div>
  );
}


export function ThesisButton({ versionId, filename }: { versionId: string; filename: string }) {
  const download = useFileDownload();
  return (
    <Button
      variant="secondary"
      size="sm"
      leftIcon="download"
      onClick={() => download({ name: filename, sizeBytes: 0, uploadedAt: '', downloadPath: ENDPOINTS.lifecycle.thesisVersions.download(versionId) })}
    >
      {TEXT.common.openThesis}
    </Button>
  );
}

/** A button that opens a confirm dialog and runs one command, with pending state, a retry key and error handling. */
export function CommandButton({
  children,
  title,
  description,
  run,
  success,
  tone = 'info',
  variant = 'primary',
  disabled = false,
  body,
  onDone,
  confirmLabel = 'Confirm',
  size,
}: {
  children: ReactNode;
  title: string;
  description: string;
  run: (key: string) => Promise<unknown>;
  success: string;
  tone?: 'info' | 'warning';
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  body?: ReactNode;
  onDone: () => void;
  confirmLabel?: string;
  size?: 'sm' | 'md';
}) {
  const toast = useToast();
  const retry = useRetryKey();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const confirm = async () => {
    setPending(true);
    try {
      await run(retry.keyFor(title));
      retry.done();
      setOpen(false);
      toast.success(success);
      onDone();
    } catch (error) {
      setOpen(false);
      toast.error(title, errorText(error));
      if (error instanceof ApiError && error.status === 409) onDone();
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <Button variant={variant} size={size} onClick={() => setOpen(true)}>
        {children}
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => void confirm()}
        pending={pending}
        confirmDisabled={disabled}
        tone={tone === 'warning' ? 'warning' : 'info'}
        icon={tone === 'warning' ? 'warning' : 'sliders'}
        title={title}
        description={description}
        confirmLabel={confirmLabel}
      >
        {body}
      </ConfirmDialog>
    </>
  );
}
