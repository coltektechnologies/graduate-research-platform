import { useState, type FormEvent } from 'react';
import { Button, Dialog, EmptyState, Input, ListRow, PageHeader, Panel, QueryView, StatusBadge, Switch } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { staggerStyle } from '@/shared/utils/stagger';
import { saveSchool, type SchoolInput, type SchoolView } from '@/features/platform/institution-admin/api/academicApi';
import { ACADEMIC_TEXT, SCHOOLS_TEXT } from '@/features/platform/institution-admin/content/academic';
import { useSchools } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';

const TEXT = SCHOOLS_TEXT;
const CODE = /^[A-Z]{2,6}$/;

interface SchoolDialogProps {
  open: boolean;
  school: SchoolView | null;
  existingCodes: string[];
  onClose: () => void;
}

function SchoolDialog({ open, school, existingCodes, onClose }: SchoolDialogProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const save = useMutation(saveSchool);
  const [values, setValues] = useState<SchoolInput>({ name: school?.name ?? '', code: school?.code ?? '', active: school?.active ?? true });
  const [errors, setErrors] = useState<{ name?: string; code?: string }>({});

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const next = {
      name: values.name.trim() ? undefined : TEXT.errors.name,
      code: !CODE.test(values.code) ? TEXT.errors.code : existingCodes.includes(values.code) && values.code !== school?.code ? TEXT.errors.codeTaken : undefined,
    };
    setErrors(next);
    if (next.name || next.code) return;
    const saved = await save.mutate(user, { ...values, name: values.name.trim() }, school?.id);
    toast.success(TEXT.saved(saved.name));
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={school ? TEXT.dialogEdit : TEXT.dialogAdd}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={save.pending}>
            {ACADEMIC_TEXT.cancel}
          </Button>
          <Button type="submit" form="school-form" loading={save.pending}>
            {ACADEMIC_TEXT.save}
          </Button>
        </>
      }
    >
      <form id="school-form" noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
        <Input label={TEXT.name} value={values.name} error={errors.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
        <Input label={TEXT.codeLabel} value={values.code} error={errors.code} onChange={(e) => setValues({ ...values, code: e.target.value.toUpperCase().replace(/[^A-Z]/g, '') })} />
        <Switch label={TEXT.activeLabel} description={TEXT.activeHint} checked={values.active} onChange={(active) => setValues({ ...values, active })} />
      </form>
    </Dialog>
  );
}

/** Top-level academic units of the institution. */
export function SchoolsScreen({ links }: LinksProps) {
  const schools = useSchools();
  const [editing, setEditing] = useState<{ open: boolean; school: SchoolView | null; key: number }>({ open: false, school: null, key: 0 });
  const open = (school: SchoolView | null) => setEditing((current) => ({ open: true, school, key: current.key + 1 }));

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
      <QueryView query={schools} isEmpty={(list) => list.length === 0} empty={<EmptyState icon="school" title={TEXT.emptyTitle} description={TEXT.emptyText} />}>
        {(list) => (
          <div className="stagger flex flex-col gap-2.5">
            {list.map((school, index) => (
              <ListRow
                key={school.id}
                style={staggerStyle(index)}
                title={school.name}
                subtitle={TEXT.code(school.code)}
                columns="minmax(0,2fr) minmax(0,0.8fr) minmax(0,1fr) auto"
                meta={[<StatusBadge key="state" tone={school.active ? 'success' : 'neutral'}>{school.active ? ACADEMIC_TEXT.active : ACADEMIC_TEXT.inactive}</StatusBadge>, TEXT.departments(school.departmentCount)]}
                action={
                  <Button variant="secondary" size="sm" onClick={() => open(school)}>
                    {ACADEMIC_TEXT.edit}
                  </Button>
                }
              />
            ))}
          </div>
        )}
      </QueryView>
      <Panel size="sm">{TEXT.note}</Panel>
      <SchoolDialog
        key={editing.key}
        open={editing.open}
        school={editing.school}
        existingCodes={(schools.data ?? []).map((school) => school.code)}
        onClose={() => setEditing((current) => ({ ...current, open: false }))}
      />
    </div>
  );
}
