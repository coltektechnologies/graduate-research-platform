import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, buttonClasses, Card, Input, PageHeader, Panel, Select, StatusBadge, Textarea } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { inviteMember, isMemberEmailTaken, tenantRoles } from '@/features/platform/institution-admin/api/usersApi';
import { IA_COMMON } from '@/features/platform/institution-admin/content/common';
import { INVITE_TEXT, USERS_TEXT } from '@/features/platform/institution-admin/content/users';
import { useDepartments, useProgrammes, useSchools } from '@/features/platform/institution-admin/hooks';
import type { InviteMemberInput, LinksProps } from '@/features/platform/institution-admin/types';
import { isEmail } from '@/shared/utils/email';
import { APP_CONFIG } from '@/shared/config/app';

/** The backend fixes the invitation expiry at 72 hours and does not accept a welcome note. */
const MOCK_ONLY = APP_CONFIG.useMocks;

const TEXT = INVITE_TEXT;
/** Invite a person into the institution with one starting role. */
export function InviteUserScreen({ links }: LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const invite = useMutation(inviteMember);
  const roles = tenantRoles();
  const schools = (useSchools().data ?? []).filter((school) => school.active);
  const departments = useDepartments().data ?? [];
  const programmes = useProgrammes().data ?? [];
  const [schoolId, setSchoolId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [programmeId, setProgrammeId] = useState('');
  const [values, setValues] = useState<InviteMemberInput>({
    name: '',
    email: '',
    roleId: roles.find((role) => role.id === 'r_gs_staff' || role.id === 'graduate_school_staff')?.id ?? roles[0]?.id ?? '',
    unit: TEXT.offices[0],
    scope: TEXT.offices[0],
    expiryDays: TEXT.expiryOptions[1],
    welcomeNote: '',
  });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const selectedSchool = schools.find((school) => school.name === values.unit);
  const unitDepartments = selectedSchool ? departments.filter((department) => department.schoolId === selectedSchool.id && department.active) : [];

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const email = values.email.trim().toLowerCase();
    const next = {
      email: !isEmail(email) ? TEXT.errors.email : isMemberEmailTaken(email) ? TEXT.errors.taken : undefined,
      name: values.name.trim() ? undefined : TEXT.errors.name,
    };
    setErrors(next);
    if (next.email || next.name) return;
    const school = schools.find((item) => item.id === schoolId);
    const department = departments.find((item) => item.id === departmentId);
    const scopeRef: InviteMemberInput['scopeRef'] = programmeId
      ? { kind: 'programme', id: programmeId }
      : departmentId
        ? { kind: 'department', id: departmentId }
        : schoolId
          ? { kind: 'school', id: schoolId }
          : { kind: 'institution' };
    const input = MOCK_ONLY ? values : { ...values, unit: school?.name ?? TEXT.wholeInstitution, scope: department?.name ?? school?.name ?? TEXT.wholeInstitution, scopeRef };
    const created = await invite.mutate(user, input);
    toast.success(TEXT.sent(created.name));
    void navigate(created.id ? links.membership(created.id) : links.users);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader breadcrumbs={[{ label: USERS_TEXT.title, to: links.users }, { label: TEXT.title }]} title={TEXT.title} description={TEXT.description} />
      <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-5">
        <Card padding="lg" className="grid animate-rise grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
          <Input type="email" leftIcon="mail" label={TEXT.email} value={values.email} error={errors.email} onChange={(e) => setValues({ ...values, email: e.target.value })} />
          <Input label={TEXT.name} value={values.name} error={errors.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
          <Select label={TEXT.role} options={roles.map((role) => ({ value: role.id, label: role.label }))} value={values.roleId} onChange={(e) => setValues({ ...values, roleId: e.target.value })} />
          {MOCK_ONLY ? (
            <>
              <Select
                label={TEXT.unit}
                options={[...TEXT.offices, ...schools.map((school) => school.name)].map((unit) => ({ value: unit, label: unit }))}
                value={values.unit}
                onChange={(e) => setValues({ ...values, unit: e.target.value, scope: e.target.value })}
              />
              {unitDepartments.length > 0 && (
                <div key={values.unit} className="animate-rise">
                  <Select
                    label={TEXT.department}
                    options={[values.unit, ...unitDepartments.map((department) => department.name)].map((scope) => ({ value: scope, label: scope === values.unit ? TEXT.wholeUnit : scope }))}
                    value={values.scope}
                    onChange={(e) => setValues({ ...values, scope: e.target.value })}
                  />
                </div>
              )}
            </>
          ) : (
            <>
              <Select
                label={TEXT.school}
                options={[{ value: '', label: TEXT.wholeInstitution }, ...schools.map((school) => ({ value: school.id, label: school.name }))]}
                value={schoolId}
                onChange={(e) => {
                  setSchoolId(e.target.value);
                  setDepartmentId('');
                  setProgrammeId('');
                }}
              />
              <Select
                label={TEXT.department}
                disabled={!schoolId}
                options={
                  schoolId
                    ? [
                        { value: '', label: TEXT.wholeUnit },
                        ...departments.filter((item) => item.schoolId === schoolId && item.active).map((item) => ({ value: item.id, label: item.name })),
                      ]
                    : [{ value: '', label: TEXT.pickSchoolFirst }]
                }
                value={departmentId}
                onChange={(e) => {
                  setDepartmentId(e.target.value);
                  setProgrammeId('');
                }}
              />
              <Select
                label={TEXT.programme}
                disabled={!departmentId}
                options={
                  departmentId
                    ? [
                        { value: '', label: TEXT.wholeDepartment },
                        ...programmes.filter((item) => item.departmentId === departmentId && item.active).map((item) => ({ value: item.id, label: item.name })),
                      ]
                    : [{ value: '', label: TEXT.pickDepartmentFirst }]
                }
                value={programmeId}
                onChange={(e) => setProgrammeId(e.target.value)}
              />
            </>
          )}
          <div className="flex flex-col gap-1.5">
            <span className="type-label text-fg">{TEXT.state}</span>
            <StatusBadge tone="success" className="self-start">
              {TEXT.stateValue}
            </StatusBadge>
          </div>
          {MOCK_ONLY ? (
            <Select
              label={TEXT.expiry}
              options={TEXT.expiryOptions.map((days) => ({ value: String(days), label: TEXT.days(days) }))}
              value={String(values.expiryDays)}
              onChange={(e) => setValues({ ...values, expiryDays: Number(e.target.value) })}
            />
          ) : (
            <div className="flex flex-col gap-1.5">
              <span className="type-label text-fg">{TEXT.expiry}</span>
              <span className="type-body text-fg-muted">{TEXT.expiryFixed}</span>
            </div>
          )}
          {MOCK_ONLY && (
            <Textarea label={TEXT.welcome} rows={2} placeholder={TEXT.welcomePlaceholder} value={values.welcomeNote} onChange={(e) => setValues({ ...values, welcomeNote: e.target.value })} />
          )}
        </Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <Panel tone="info" size="sm" className="flex-1">
            {TEXT.note}
          </Panel>
          <div className="flex shrink-0 justify-end gap-2">
            <Link to={links.users} className={buttonClasses({ variant: 'secondary' })}>
              {IA_COMMON.cancel}
            </Link>
            <Button type="submit" leftIcon="send" loading={invite.pending}>
              {TEXT.submit}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
