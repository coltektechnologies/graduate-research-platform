import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonClasses, EmptyState, Input, ListRow, PageHeader, Panel, QueryView, Select, StatusBadge } from '@/shared/components/ui';
import { useCurrentUser } from '@/shared/hooks/useSession';
import type { MfaState, PlatformRole, StaffState } from '@/shared/types/platform';
import { staggerStyle } from '@/shared/utils/stagger';
import { COMMON_TEXT } from '@/features/platform/platform-admin/content/common';
import { MFA_LABELS, PLATFORM_ROLE_LABELS, STAFF_STATE_LABELS, STAFF_TEXT } from '@/features/platform/platform-admin/content/staff';
import { useStaffList } from '@/features/platform/platform-admin/hooks';
import type { LinksProps } from '@/features/platform/platform-admin/types';
import { PlatformRoleBadge, StaffStateBadge } from '../common/badges';

const TEXT = STAFF_TEXT;
const ALL = 'all';

interface Filters {
  search: string;
  role: PlatformRole | typeof ALL;
  state: StaffState | typeof ALL;
  mfa: MfaState | typeof ALL;
}

const EMPTY_FILTERS: Filters = { search: '', role: ALL, state: ALL, mfa: ALL };

const options = <K extends string>(placeholder: string, labels: Record<K, string>) => [
  { value: ALL, label: placeholder },
  ...(Object.keys(labels) as K[]).map((value) => ({ value, label: labels[value] })),
];

/** COLTEK operator accounts with their role, state and MFA. */
export function StaffScreen({ links }: LinksProps) {
  const user = useCurrentUser();
  const staff = useStaffList();
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);

  const filtered = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return (staff.data ?? []).filter(
      (member) =>
        (!query || member.name.toLowerCase().includes(query) || member.email.includes(query)) &&
        (filters.role === ALL || member.role === filters.role) &&
        (filters.state === ALL || member.state === filters.state) &&
        (filters.mfa === ALL || member.mfa === filters.mfa),
    );
  }, [staff.data, filters]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={TEXT.title}
        description={TEXT.description}
        actions={
          <Link to={links.inviteStaff} className={buttonClasses({})}>
            {TEXT.invite}
          </Link>
        }
      />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" size="md" value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        <Select aria-label={TEXT.roleFilter} size="md" options={options(TEXT.roleFilter, PLATFORM_ROLE_LABELS)} value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value as Filters['role'] })} />
        <Select aria-label={TEXT.stateFilter} size="md" options={options(TEXT.stateFilter, STAFF_STATE_LABELS)} value={filters.state} onChange={(e) => setFilters({ ...filters, state: e.target.value as Filters['state'] })} />
        <Select aria-label={TEXT.mfaFilter} size="md" options={options(TEXT.mfaFilter, MFA_LABELS)} value={filters.mfa} onChange={(e) => setFilters({ ...filters, mfa: e.target.value as Filters['mfa'] })} />
      </div>
      <QueryView
        query={staff}
        isEmpty={(list) => list.length === 0}
        empty={<EmptyState icon="userCog" title={TEXT.emptyTitle} description={TEXT.emptyText} />}
      >
        {() =>
          filtered.length === 0 ? (
            <EmptyState filtered onClearFilters={() => setFilters(EMPTY_FILTERS)} />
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
                  columns="minmax(0,2fr) minmax(0,1fr) minmax(0,0.8fr) minmax(0,1fr) auto"
                  meta={[<PlatformRoleBadge key="role" role={member.role} />, <StaffStateBadge key="state" state={member.state} />, MFA_LABELS[member.mfa]]}
                  action={
                    <Link to={links.staffMember(member.id)} className={buttonClasses({ variant: 'secondary', size: 'sm' })}>
                      {COMMON_TEXT.open}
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
