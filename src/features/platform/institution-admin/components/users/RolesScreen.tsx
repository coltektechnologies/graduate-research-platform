import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@/shared/components/icons";
import {
  Button,
  Card,
  CardHeader,
  ConfirmDialog,
  ConflictDialog,
  PageHeader,
  Panel,
  QueryView,
  Select,
  SkeletonDetail,
  StatusBadge,
} from "@/shared/components/ui";
import { useConflict } from "@/shared/hooks/useConflict";
import { useMutation } from "@/shared/hooks/useMutation";
import { useCurrentUser } from "@/shared/hooks/useSession";
import { useToast } from "@/shared/hooks/useToast";
import { cn } from "@/shared/utils/cn";
import { staggerStyle } from "@/shared/utils/stagger";
import {
  assignableRoles,
  tenantRoles,
  updateRoles,
} from "@/features/platform/institution-admin/api/usersApi";
import { useQuery } from "@/shared/hooks/useQuery";
import { IA_COMMON } from "@/features/platform/institution-admin/content/common";
import {
  MEMBERSHIP_TEXT,
  ROLES_TEXT,
  USERS_TEXT,
} from "@/features/platform/institution-admin/content/users";
import {
  useDepartments,
  useMembership,
  useProgrammes,
} from "@/features/platform/institution-admin/hooks";
import type { UnitScope } from "@/features/platform/institution-admin/api/live";
import type {
  LinksProps,
  MembershipView,
} from "@/features/platform/institution-admin/types";

const TEXT = ROLES_TEXT;

export interface RolesScreenProps extends LinksProps {
  membershipId: string;
}

function RolesForm({ member, links }: { member: MembershipView } & LinksProps) {
  const user = useCurrentUser();
  const toast = useToast();
  const navigate = useNavigate();
  const save = useMutation(updateRoles);
  const { conflict, capture, clear } = useConflict();
  const [selected, setSelected] = useState<string[]>(member.roleIds);
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  // Roles such as Academic Coordinator apply to one department or programme; value is "kind:id".
  const [units, setUnits] = useState<Record<string, string>>({});
  const departments = (useDepartments().data ?? []).filter(
    (item) => item.active,
  );
  const programmes = (useProgrammes().data ?? []).filter((item) => item.active);
  // Roles the backend lets this person give, plus the member's current roles so old ones can still be removed.
  const firstDepartment = departments[0]?.id;
  const offered = useQuery(`ia:assignable-roles:${firstDepartment ?? ""}`, () => assignableRoles(firstDepartment));
  const roles = tenantRoles().filter(
    (role) => member.roleIds.includes(role.id) || (offered.data ?? []).some((item) => item.id === role.id),
  );
  const unitOptions = [
    ...departments.map((item) => ({
      value: `department:${item.id}`,
      label: item.name,
    })),
    ...programmes.map((item) => ({
      value: `programme:${item.id}`,
      label: item.name,
    })),
  ];
  const unitLabel = (roleId: string) =>
    unitOptions.find((option) => option.value === units[roleId])?.label;

  const removed = roles.filter(
    (role) => member.roleIds.includes(role.id) && !selected.includes(role.id),
  );
  const added = roles.filter(
    (role) => !member.roleIds.includes(role.id) && selected.includes(role.id),
  );
  const changes = [
    ...removed.map((role) => TEXT.remove(role.label)),
    ...added.map((role) =>
      TEXT.add(
        role.label,
        (role.needsUnit && unitLabel(role.id)) || role.scopeLabel,
      ),
    ),
  ];

  const toggle = (id: string) => {
    setError(undefined);
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  };

  const onReview = () => {
    if (selected.length === 0) {
      setError(TEXT.atLeastOne);
      return;
    }
    if (changes.length === 0) {
      setError(TEXT.noChanges);
      return;
    }
    const missing = added.find((role) => role.needsUnit && !units[role.id]);
    if (missing) {
      setError(
        unitOptions.length ? TEXT.unitNeeded(missing.label) : TEXT.noUnits,
      );
      return;
    }
    setConfirming(true);
  };

  const submit = async (version: number) => {
    try {
      const scopes = Object.fromEntries(
        Object.entries(units).map(([role, value]) => {
          const [kind, id] = value.split(":") as [UnitScope["kind"], string];
          return [role, { kind, id }];
        }),
      );
      await save.mutate(
        user,
        member.id,
        selected,
        changes.join("; "),
        version,
        scopes,
      );
      setConfirming(false);
      clear();
      toast.success(TEXT.done);
      void navigate(links.membership(member.id));
    } catch (caught) {
      setConfirming(false);
      if (!capture(caught)) throw caught;
    }
  };

  const groups = (["administration", "academic"] as const).map((group) => ({
    group,
    roles: roles.filter((role) => role.group === group),
  }));

  return (
    <>
      <Card className="flex animate-rise flex-col gap-3">
        <CardHeader className="mb-0" title={TEXT.current} />
        <div className="flex flex-wrap items-center gap-3">
          {member.roles.map((role) => (
            <StatusBadge key={role.id} tone="info">
              {role.label}
            </StatusBadge>
          ))}
          <span className="type-body text-fg">{TEXT.scope(member.scope)}</span>
        </div>
      </Card>

      <Card padding="lg" className="flex animate-rise flex-col gap-5">
        <CardHeader className="mb-0" title={TEXT.assignments} />
        {groups.map(({ group, roles: list }) => (
          <fieldset key={group} className="flex flex-col gap-2">
            <legend className="mb-2 type-labelr text-fg-muted uppercase">
              {TEXT.groups[group]}
            </legend>
            <div className="stagger flex flex-col gap-2">
              {list.map((role, index) => {
                const checked = selected.includes(role.id);
                const pickUnit =
                  checked &&
                  role.needsUnit &&
                  !member.roleIds.includes(role.id);
                return (
                  <div key={role.id} className="flex flex-col gap-2">
                    <label
                      style={staggerStyle(index)}
                      className={cn(
                        "grid cursor-pointer grid-cols-[auto_minmax(0,2fr)_minmax(0,1fr)_auto] items-center gap-3 rounded-sm border px-4 py-3 transition-colors duration-150",
                        checked
                          ? "border-primary/30 bg-primary-soft"
                          : "border-transparent bg-surface-muted hover:border-border-strong",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(role.id)}
                        className="size-4 accent-primary"
                      />
                      <span className="type-body-medium text-fg">
                        {role.label}
                      </span>
                      <span className="type-caption text-fg-muted">
                        {role.scopeLabel}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 type-caption",
                          checked
                            ? "font-medium text-success"
                            : "text-fg-subtle",
                        )}
                      >
                        {checked && (
                          <Icon
                            name="check"
                            size="xs"
                            className="animate-check"
                          />
                        )}
                        {checked ? TEXT.selected : TEXT.notAssigned}
                      </span>
                    </label>
                    {pickUnit && (
                      <Select
                        containerClassName="ml-11"
                        label={TEXT.unit}
                        placeholder={
                          unitOptions.length
                            ? TEXT.unitPlaceholder
                            : TEXT.noUnits
                        }
                        disabled={unitOptions.length === 0}
                        options={unitOptions}
                        value={units[role.id] ?? ""}
                        onChange={(e) => {
                          setError(undefined);
                          setUnits((current) => ({
                            ...current,
                            [role.id]: e.target.value,
                          }));
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </fieldset>
        ))}
        <p className="type-caption text-fg-muted">{TEXT.note}</p>
      </Card>

      <div className="flex flex-col items-end gap-2">
        {error && (
          <p className="animate-rise type-caption text-danger">{error}</p>
        )}
        <Button onClick={onReview}>{TEXT.review}</Button>
      </div>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => void submit(member.version)}
        title={TEXT.confirmTitle}
        description={TEXT.confirmDescription(user.context)}
        summary={changes.map((line) => (
          <span key={line}>{line}</span>
        ))}
        confirmLabel={TEXT.confirmAction}
        pending={save.pending}
      />
      <ConflictDialog
        text={IA_COMMON.conflict}
        conflict={conflict}
        onReview={clear}
        onRetry={() => void submit(member.version)}
        retrying={save.pending}
      />
    </>
  );
}

/** Choose which institution roles a member holds. */
export function RolesScreen({ membershipId, links }: RolesScreenProps) {
  const user = useCurrentUser();
  const membership = useMembership(membershipId);

  return (
    <QueryView query={membership} loading={<SkeletonDetail />}>
      {(member) => (
        <div className="flex flex-col gap-5">
          <PageHeader
            breadcrumbs={[
              { label: USERS_TEXT.title, to: links.users },
              { label: member.name, to: links.membership(member.id) },
              { label: TEXT.title },
            ]}
            title={TEXT.title}
            description={TEXT.description}
            actions={<StatusBadge tone="warning">{TEXT.badge}</StatusBadge>}
          />
          {member.email === user.email ? (
            <Panel tone="info">{MEMBERSHIP_TEXT.ownMembership}</Panel>
          ) : (
            <RolesForm member={member} links={links} />
          )}
        </div>
      )}
    </QueryView>
  );
}
