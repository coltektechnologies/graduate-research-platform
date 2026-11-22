import { useState, type FormEvent } from 'react';
import { Button, Dialog, EmptyState, Input, ListRow, PageHeader, Panel, QueryView, StatusBadge, Timeline } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import type { AcademicYear } from '@/shared/types/platform';
import { formatDate, formatShortDate } from '@/shared/utils/format';
import { staggerStyle } from '@/shared/utils/stagger';
import { createAcademicYear, isAcademicYearTaken, type AcademicYearInput } from '@/features/platform/institution-admin/api/academicApi';
import { ACADEMIC_TEXT, YEARS_TEXT } from '@/features/platform/institution-admin/content/academic';
import { useAcademicYears } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = YEARS_TEXT;
const YEAR_PATTERN = /^(\d{4})\/(\d{4})$/;
const STATUS_TONES = { current: 'success', closed: 'neutral', upcoming: 'info' } as const;

const nextYearDefaults = (years: AcademicYear[]): AcademicYearInput => {
  const latest = years[0];
  const startYear = latest ? new Date(latest.start).getUTCFullYear() + 1 : new Date().getUTCFullYear();
  return { name: `${startYear}/${startYear + 1}`, start: `${startYear}-09-01`, end: `${startYear + 1}-08-31` };
};

function YearDialog({ open, years, onClose }: { open: boolean; years: AcademicYear[]; onClose: () => void }) {
  const user = useCurrentUser();
  const toast = useToast();
  const create = useMutation(createAcademicYear);
  const [values, setValues] = useState<AcademicYearInput>(() => nextYearDefaults(years));
  const [errors, setErrors] = useState<{ name?: string; end?: string }>({});

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const match = YEAR_PATTERN.exec(values.name.trim());
    const next = {
      name: !match || Number(match[2]) !== Number(match[1]) + 1 ? TEXT.errors.name : isAcademicYearTaken(values.name) ? TEXT.errors.taken : undefined,
      end: values.end > values.start ? undefined : TEXT.errors.dates,
    };
    setErrors(next);
    if (next.name || next.end) return;
    const created = await create.mutate(user, values);
    toast.success(TEXT.created(created.name));
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={TEXT.dialogTitle}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={create.pending}>
            {ACADEMIC_TEXT.cancel}
          </Button>
          <Button type="submit" form="year-form" loading={create.pending}>
            {ACADEMIC_TEXT.save}
          </Button>
        </>
      }
    >
      <form id="year-form" noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
        <Input label={TEXT.name} value={values.name} error={errors.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input type="date" label={TEXT.start} value={values.start} onChange={(e) => setValues({ ...values, start: e.target.value })} />
          <Input type="date" label={TEXT.end} value={values.end} error={errors.end} onChange={(e) => setValues({ ...values, end: e.target.value })} />
        </div>
        <p className="type-caption text-fg-muted">{TEXT.termsHint}</p>
      </form>
    </Dialog>
  );
}

function YearDetail({ year, onClose }: { year: AcademicYear | null; onClose: () => void }) {
  return (
    <Dialog
      open={year !== null}
      onClose={onClose}
      title={year ? TEXT.detailTitle(year.name) : ''}
      description={year ? TEXT.dates(formatDate(year.start), formatDate(year.end)) : undefined}
      footer={
        <Button variant="secondary" onClick={onClose}>
          {TEXT.close}
        </Button>
      }
    >
      {year && <Timeline items={year.terms.map((term) => ({ id: term.name, time: term.name, title: `${formatShortDate(term.start)} – ${formatDate(term.end)}` }))} />}
    </Dialog>
  );
}

/** Institution calendar with the current year and history. */
export function AcademicYearsScreen({ links }: LinksProps) {
  const years = useAcademicYears();
  const [dialog, setDialog] = useState({ open: false, key: 0 });
  const [viewing, setViewing] = useState<AcademicYear | null>(null);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumbs={[{ label: ACADEMIC_TEXT.title, to: links.academicSetup }, { label: TEXT.title }]}
        title={TEXT.title}
        description={TEXT.description}
        actions={
          <Button leftIcon="plus" onClick={() => setDialog((current) => ({ open: true, key: current.key + 1 }))}>
            {TEXT.add}
          </Button>
        }
      />
      <QueryView query={years} isEmpty={(list) => list.length === 0} empty={<EmptyState icon="calendar" title={TEXT.historyTitle} />}>
        {(list) => {
          const current = list.find((year) => year.status === 'current');
          const others = list.filter((year) => year !== current);
          return (
            <div className="flex flex-col gap-5">
              {current && (
                <Panel tone="info" title={TEXT.currentTitle(current.name)} className="animate-rise">
                  <div className="flex flex-col gap-2">
                    <p className="type-body text-fg">{TEXT.dates(formatDate(current.start), formatDate(current.end))}</p>
                    <div className="flex flex-wrap items-center gap-3">
                      <StatusBadge tone="success" dot>
                        {TEXT.badge}
                      </StatusBadge>
                      <span className="type-caption">
                        {current.terms.map((term) => TEXT.term(term.name, formatShortDate(term.start), formatShortDate(term.end))).join(' · ')}
                      </span>
                    </div>
                  </div>
                </Panel>
              )}
              <section className="flex flex-col gap-3">
                <h2 className="type-section text-fg">{TEXT.historyTitle}</h2>
                <div className="stagger flex flex-col gap-2.5">
                  {others.map((year, index) => (
                    <ListRow
                      key={year.id}
                      style={staggerStyle(index)}
                      title={year.name}
                      columns="minmax(0,1.6fr) minmax(0,0.8fr) minmax(0,1fr) auto"
                      meta={[<StatusBadge key="status" tone={STATUS_TONES[year.status]}>{TEXT.statuses[year.status]}</StatusBadge>, TEXT.terms(year.terms.length)]}
                      action={
                        <Button variant="secondary" size="sm" onClick={() => setViewing(year)}>
                          {TEXT.view}
                        </Button>
                      }
                    />
                  ))}
                </div>
              </section>
              <Panel title={TEXT.distinctionsTitle}>{TEXT.distinctionsText}</Panel>
              <YearDialog key={dialog.key} open={dialog.open} years={list} onClose={() => setDialog((state) => ({ ...state, open: false }))} />
            </div>
          );
        }}
      </QueryView>
      <YearDetail year={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}
