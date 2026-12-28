import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, buttonClasses, Card, Input, PageHeader, Panel, Select, StatusBadge } from '@/shared/components/ui';
import { useMutation } from '@/shared/hooks/useMutation';
import { useQuery } from '@/shared/hooks/useQuery';
import { useCurrentUser } from '@/shared/hooks/useSession';
import { useToast } from '@/shared/hooks/useToast';
import { invitableRoles, inviteMember, isMemberEmailTaken } from '@/features/platform/institution-admin/api/usersApi';
import { IA_COMMON } from '@/features/platform/institution-admin/content/common';
import { INVITE_TEXT, USERS_TEXT } from '@/features/platform/institution-admin/content/users';
import { useDepartments, useProgrammes, useSchools } from '@/features/platform/institution-admin/hooks';
import type { InviteMemberInput, LinksProps } from '@/features/platform/institution-admin/types';
import { isEmail } from '@/shared/utils/email';

/** The backend fixes the invitation expiry at 72 hours and does not accept a welcome note. */

const TEXT = INVITE_TEXT;
/** Invite a person into the institution with one starting role. */
export function InviteUserScreen({ links }: LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const invite = useMutation(inviteMember);
  const schools = (useSchools().data ?? []).filter((school) => school.active);
  const departments = useDepartments().data ?? [];
  const programmes = useProgrammes().data ?? [];
  const [schoolId, setSchoolId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [programmeId, setProgrammeId] = useState('');
  const scopeRef: NonNullable<InviteMemberInput['scopeRef']> = programmeId
    ? { kind: 'programme', id: programmeId }
    : departmentId
      ? { kind: 'department', id: departmentId }
      : schoolId
        ? { kind: 'school', id: schoolId }
        : { kind: 'institution' };
  // The roles offered depend on the chosen scope and on what the signed-in person may give there.
  const roleOptions = useQuery(`ia:invite-roles:${JSON.stringify(scopeRef)}`, () => invitableRoles(scopeRef));
  const roles = roleOptions.data ?? [];
  const [values, setValues] = useState<InviteMemberInput>({
    name: '',
    email: '',
    roleId: 'graduate_school_staff',
    unit: TEXT.offices[0],
    scope: TEXT.offices[0],
    expiryDays: TEXT.expiryOptions[1],
    welcomeNote: '',
  });
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  // When the scope changes the options, fall back to the first role offered there.
  const roleId = roles.some((role) => role.id === values.roleId) ? values.roleId : (roles[0]?.id ?? '');

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const email = values.email.trim().toLowerCase();
    const next = {
      email: !isEmail(email) ? TEXT.errors.email : isMemberEmailTaken(email) ? TEXT.errors.taken : undefined,
      name: values.name.trim() ? undefined : TEXT.errors.name,
    };
    setErrors(next);
    if (next.email || next.name || !roleId) return;
    const school = schools.find((item) => item.id === schoolId);
    const department = departments.find((item) => item.id === departmentId);
    const input = { ...values, roleId, unit: school?.name ?? TEXT.wholeInstitution, scope: department?.name ?? school?.name ?? TEXT.wholeInstitution, scopeRef };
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
          <Select
            label={TEXT.role}
            disabled={roles.length === 0}
            options={roles.length ? roles.map((role) => ({ value: role.id, label: role.label })) : [{ value: '', label: roleOptions.status === 'loading' ? TEXT.rolesLoading : TEXT.noRolesHere }]}
            value={roleId}
            onChange={(e) => setValues({ ...values, roleId: e.target.value })}
          />
          {(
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
          {(
            <div className="flex flex-col gap-1.5">
              <span className="type-label text-fg">{TEXT.expiry}</span>
              <span className="type-body text-fg-muted">{TEXT.expiryFixed}</span>
            </div>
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
