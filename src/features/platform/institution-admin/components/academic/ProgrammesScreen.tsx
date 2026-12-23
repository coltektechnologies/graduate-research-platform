import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, buttonClasses, Dialog, EmptyState, Input, ListRow, PageHeader, QueryView, Select, StatusBadge } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { staggerStyle } from '@/shared/utils/stagger';
import { createProgramme, type ProgrammeInput } from '@/features/platform/institution-admin/api/academicApi';
import { ACADEMIC_TEXT, PROGRAMMES_TEXT, QUALIFICATION_LEVELS } from '@/features/platform/institution-admin/content/academic';
import { useDepartments, useProgrammes } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = PROGRAMMES_TEXT;
const CODE = /^[A-Z]{2,6}$/;

function ProgrammeDialog({ open, onClose, links }: { open: boolean; onClose: () => void } & LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const create = useMutation(createProgramme);
  const departments = useDepartments().data ?? [];
  const active = departments.filter((department) => department.active);
  const [values, setValues] = useState<ProgrammeInput>({ name: '', code: '', level: 'MPhil', departmentId: active[0]?.id ?? '' });
  const [errors, setErrors] = useState<{ name?: string; code?: string }>({});

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next = { name: values.name.trim() ? undefined : TEXT.errors.name, code: CODE.test(values.code) ? undefined : TEXT.errors.code };
    setErrors(next);
    if (next.name || next.code) return;
    const created = await create.mutate(user, { ...values, name: values.name.trim() });
    toast.success(TEXT.created(created.name), TEXT.createdDetail);
    onClose();
    void navigate(links.programme(created.id));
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
          <Button type="submit" form="programme-form" loading={create.pending}>
            {ACADEMIC_TEXT.save}
          </Button>
        </>
      }
    >
      <form id="programme-form" noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
        <Input label={TEXT.name} value={values.name} error={errors.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
        <Input label={TEXT.code} value={values.code} error={errors.code} onChange={(e) => setValues({ ...values, code: e.target.value.toUpperCase().replace(/[^A-Z]/g, '') })} />
        <Select label={TEXT.level} options={QUALIFICATION_LEVELS.map((level) => ({ value: level, label: level }))} value={values.level} onChange={(e) => setValues({ ...values, level: e.target.value })} />
        <Select label={TEXT.department} options={active.map((department) => ({ value: department.id, label: department.name }))} value={values.departmentId} onChange={(e) => setValues({ ...values, departmentId: e.target.value })} />
      </form>
    </Dialog>
  );
}

/** Programme catalogue with qualification level and status. */
export function ProgrammesScreen({ links }: LinksProps) {
  const programmes = useProgrammes();
  const [dialog, setDialog] = useState({ open: false, key: 0 });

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
      <QueryView query={programmes} isEmpty={(list) => list.length === 0} empty={<EmptyState icon="academicSetup" title={TEXT.emptyTitle} description={TEXT.emptyText} />}>
        {(list) => (
          <div className="stagger flex flex-col gap-2.5">
            {list.map((programme, index) => {
              const gap = programme.active && programme.minimumSupervisors === 0;
              return (
                <ListRow
                  key={programme.id}
                  style={staggerStyle(index)}
                  title={programme.name}
                  subtitle={TEXT.supervisors(programme.minimumSupervisors)}
                  columns="minmax(0,2fr) minmax(0,0.6fr) minmax(0,1.4fr) minmax(0,0.9fr) auto"
                  meta={[<StatusBadge key="level" tone="info">{programme.level}</StatusBadge>, programme.departmentName]}
                  badges={
                    gap ? (
                      <StatusBadge tone="warning" dot pulse>
                        {TEXT.gapBadge}
                      </StatusBadge>
                    ) : (
                      <StatusBadge tone={programme.active ? 'success' : 'neutral'}>{programme.active ? ACADEMIC_TEXT.active : ACADEMIC_TEXT.inactive}</StatusBadge>
                    )
                  }
                  action={
                    <Link to={links.programme(programme.id)} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                      {TEXT.configure}
                    </Link>
                  }
                />
              );
            })}
          </div>
        )}
      </QueryView>
      <ProgrammeDialog key={dialog.key} open={dialog.open} onClose={() => setDialog((current) => ({ ...current, open: false }))} links={links} />
    </div>
  );
}
