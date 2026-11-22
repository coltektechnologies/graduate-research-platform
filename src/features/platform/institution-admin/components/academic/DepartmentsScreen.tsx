import { useState, type FormEvent } from 'react';
import { Button, Dialog, EmptyState, Input, ListRow, PageHeader, QueryView, Select, StatusBadge, Switch } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { staggerStyle } from '@/shared/utils/stagger';
import { academicOptions, saveDepartment, type DepartmentInput, type DepartmentView } from '@/features/platform/institution-admin/api/academicApi';
import { ACADEMIC_TEXT, DEPARTMENTS_TEXT } from '@/features/platform/institution-admin/content/academic';
import { IA_COMMON } from '@/features/platform/institution-admin/content/common';
import { useDepartments } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = DEPARTMENTS_TEXT;
const CODE = /^[A-Z]{2,6}$/;
const ALL = 'all';

function DepartmentDialog({ open, department, onClose }: { open: boolean; department: DepartmentView | null; onClose: () => void }) {
  const user = useCurrentUser();
  const toast = useToast();
  const save = useMutation(saveDepartment);
  const { schools } = academicOptions();
  const [values, setValues] = useState<DepartmentInput>({
    name: department?.name ?? '',
    code: department?.code ?? '',
    schoolId: department?.schoolId ?? schools[0]?.id ?? '',
    active: department?.active ?? true,
  });
  const [errors, setErrors] = useState<{ name?: string; code?: string }>({});

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next = { name: values.name.trim() ? undefined : TEXT.errors.name, code: CODE.test(values.code) ? undefined : TEXT.errors.code };
    setErrors(next);
    if (next.name || next.code) return;
    const saved = await save.mutate(user, { ...values, name: values.name.trim() }, department?.id);
    toast.success(TEXT.saved(saved.name));
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={department ? TEXT.dialogEdit : TEXT.dialogAdd}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={save.pending}>
            {ACADEMIC_TEXT.cancel}
          </Button>
          <Button type="submit" form="department-form" loading={save.pending}>
            {ACADEMIC_TEXT.save}
          </Button>
        </>
      }
    >
      <form id="department-form" noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
        <Input label={TEXT.name} value={values.name} error={errors.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
        <Input label={TEXT.codeLabel} value={values.code} error={errors.code} onChange={(e) => setValues({ ...values, code: e.target.value.toUpperCase().replace(/[^A-Z]/g, '') })} />
        <Select label={TEXT.school} options={schools.map((school) => ({ value: school.id, label: school.name }))} value={values.schoolId} onChange={(e) => setValues({ ...values, schoolId: e.target.value })} />
        <Switch label={TEXT.activeLabel} checked={values.active} onChange={(active) => setValues({ ...values, active })} />
      </form>
    </Dialog>
  );
}

/** Departments, filtered by school or faculty. */
export function DepartmentsScreen({ links }: LinksProps) {
  const departments = useDepartments();
  const { schools } = academicOptions();
  const [school, setSchool] = useState<string>(ALL);
  const [editing, setEditing] = useState<{ open: boolean; department: DepartmentView | null; key: number }>({ open: false, department: null, key: 0 });
  const open = (department: DepartmentView | null) => setEditing((current) => ({ open: true, department, key: current.key + 1 }));
  const visible = (departments.data ?? []).filter((item) => school === ALL || item.schoolId === school);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumbs={[{ label: ACADEMIC_TEXT.title, to: links.academicSetup }, { label: TEXT.title }]}
        title={TEXT.title}
        description={TEXT.description}
        actions={
          <Button leftIcon="plus" onClick={() => open(null)}>
            {TEXT.add}
          </Button>
        }
      />
      <Select
        aria-label={TEXT.filter}
        size="md"
        containerClassName="sm:max-w-xs"
        options={[{ value: ALL, label: TEXT.all }, ...schools.map((item) => ({ value: item.id, label: item.name }))]}
        value={school}
        onChange={(e) => setSchool(e.target.value)}
      />
      <QueryView query={departments} isEmpty={(list) => list.length === 0} empty={<EmptyState icon="layers" title={TEXT.emptyTitle} description={TEXT.emptyText} />}>
        {() =>
          visible.length === 0 ? (
            <EmptyState filtered title={IA_COMMON.emptyFiltered.title} description={IA_COMMON.emptyFiltered.description} onClearFilters={() => setSchool(ALL)} />
          ) : (
            <div key={school} className="stagger flex flex-col gap-2.5">
              {visible.map((department, index) => (
                <ListRow
                  key={department.id}
                  style={staggerStyle(index)}
                  title={department.name}
                  subtitle={TEXT.meta(department.schoolName, department.code)}
                  columns="minmax(0,2fr) minmax(0,0.8fr) minmax(0,1fr) auto"
                  meta={[<StatusBadge key="state" tone={department.active ? 'success' : 'neutral'}>{department.active ? ACADEMIC_TEXT.active : ACADEMIC_TEXT.inactive}</StatusBadge>, TEXT.programmes(department.programmeCount)]}
                  action={
                    <Button variant="secondary" size="sm" onClick={() => open(department)}>
                      {ACADEMIC_TEXT.edit}
                    </Button>
                  }
                />
              ))}
            </div>
          )
        }
      </QueryView>
      <DepartmentDialog key={editing.key} open={editing.open} department={editing.department} onClose={() => setEditing((current) => ({ ...current, open: false }))} />
    </div>
  );
}
