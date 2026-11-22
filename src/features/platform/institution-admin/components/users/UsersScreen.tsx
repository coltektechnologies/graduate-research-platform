import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonClasses, EmptyState, Input, ListRow, PageHeader, Panel, QueryView, Select, StatusBadge } from '@/shared/components/ui';
import { useCurrentUser } from '@/shared/hooks/useSession';
import type { MembershipState } from '@/shared/types/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { tenantRoles } from '@/features/platform/institution-admin/api/usersApi';
import { IA_COMMON, MEMBERSHIP_STATE_LABELS } from '@/features/platform/institution-admin/content/common';
import { USERS_TEXT } from '@/features/platform/institution-admin/content/users';
import { useMemberships } from '@/features/platform/institution-admin/hooks';
import type { LinksProps } from '@/features/platform/institution-admin/types';
import { MembershipStateBadge } from '../common/badges';

const TEXT = USERS_TEXT;
const ALL = 'all';

interface Filters {
  search: string;
  role: string;
  state: MembershipState | typeof ALL;
  unit: string;
}

const EMPTY_FILTERS: Filters = { search: '', role: ALL, state: ALL, unit: ALL };

/** Institution memberships with their roles and states. */
export function UsersScreen({ links }: LinksProps) {
  const user = useCurrentUser();
  const members = useMemberships();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const units = useMemo(() => [...new Set((members.data ?? []).map((item) => item.unit))].sort(), [members.data]);

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return (members.data ?? []).filter(
      (item) =>
        (!query || item.name.toLowerCase().includes(query) || item.email.includes(query)) &&
        (filters.role === ALL || item.roleIds.includes(filters.role)) &&
        (filters.state === ALL || item.state === filters.state) &&
        (filters.unit === ALL || item.unit === filters.unit),
    );
  }, [members.data, filters]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={TEXT.title}
        description={TEXT.description}
        actions={
          <>
            <Link to={links.profileChanges} className={buttonClasses({ variant: 'secondary' })}>
              {TEXT.profileChanges}
            </Link>
            <Link to={links.inviteUser} className={buttonClasses({})}>
              {TEXT.invite}
            </Link>
          </>
        }
      />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" size="md" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <Select
          aria-label={TEXT.role}
          size="md"
          options={[{ value: ALL, label: TEXT.allRoles }, ...tenantRoles().map((role) => ({ value: role.id, label: role.label }))]}
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
        />
        <Select
          aria-label={TEXT.state}
          size="md"
          options={[{ value: ALL, label: TEXT.allStates }, ...(Object.keys(MEMBERSHIP_STATE_LABELS) as MembershipState[]).map((value) => ({ value, label: MEMBERSHIP_STATE_LABELS[value] }))]}
          value={filters.state}
          onChange={(e) => setFilters({ ...filters, state: e.target.value })}
        />
        <Select
          aria-label={TEXT.scope}
          size="md"
          options={[{ value: ALL, label: TEXT.allScopes }, ...units.map((unit) => ({ value: unit, label: unit }))]}
          value={filters.unit}
          onChange={(e) => setFilters({ ...filters, unit: e.target.value })}
        />
      </div>
      <QueryView query={members} isEmpty={(list) => list.length === 0} empty={<EmptyState icon="users" title={TEXT.emptyTitle} description={TEXT.emptyText} />}>
        {() =>
          filtered.length === 0 ? (
            <EmptyState filtered title={IA_COMMON.emptyFiltered.title} description={IA_COMMON.emptyFiltered.description} onClearFilters={() => setFilters(EMPTY_FILTERS)} />
          ) : (
            <div className="stagger flex flex-col gap-2.5">
              {filtered.map((member, index) => (
                <ListRow
                  key={member.id}
                  style={staggerStyle(index)}
                  title={
                    <span className="inline-flex items-center gap-2">
                      {member.name}
                      {member.email === user.email && <StatusBadge size="sm">{TEXT.you}</StatusBadge>}
                    </span>
                  }
                  subtitle={member.email}
                  columns="minmax(0,2fr) minmax(0,1.6fr) minmax(0,0.8fr) auto"
                  meta={[
                    <div key="role" className="flex flex-col">
                      <span className="type-body-medium text-fg">{member.roles.map((role) => role.label).join(', ')}</span>
                      <span>{member.unit}</span>
                    </div>,
                  ]}
                  badges={<MembershipStateBadge state={member.state} />}
                  action={
                    <Link to={links.membership(member.id)} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                      {IA_COMMON.open}
                    </Link>
                  }
                />
              ))}
            </div>
          )
        }
      </QueryView>
      <Panel size="sm">{TEXT.note}</Panel>
    </div>
  );
}
