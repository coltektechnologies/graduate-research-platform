import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ATTENTION_LABELS, STAGE_LABELS } from '@/shared/components/lifecycle';
import { Avatar, buttonClasses, Card, EmptyState, Input, PageHeader, Pagination, QueryView, Select, SkeletonList } from '@/shared/components/ui';
import { useCurrentUser } from '@/shared/hooks/useSession';
import type { Attention, CaseStage } from '@/shared/types/lifecycle';
import { caseTitle, versionLabel } from '@/shared/utils/lifecycle';
import { staggerStyle } from '@/shared/utils/stagger';
import { COMMON, ROLE_LABELS, STUDENTS_TEXT } from '@/features/lifecycle/academic-workspace/content';
import { useAcademicCases } from '@/features/lifecycle/academic-workspace/hooks';
import type { AcademicCaseRow, LinksProps } from '@/features/lifecycle/academic-workspace/types';
import { DueBadge } from './work';

const TEXT = STUDENTS_TEXT;
const PAGE_SIZE = 5;
const ALL = 'all';

interface Filters {
  search: string;
  programme: string;
  stage: CaseStage | typeof ALL;
  attention: Attention | typeof ALL;
}

const EMPTY: Filters = { search: '', programme: ALL, stage: ALL, attention: ALL };

const matches = (row: AcademicCaseRow, filters: Filters) => {
  const { researchCase } = row;
  const text = filters.search.trim().toLowerCase();
  const haystack = `${researchCase.studentName} ${researchCase.id} ${caseTitle(researchCase)}`.toLowerCase();
  return (
    (!text || haystack.includes(text)) &&
    (filters.programme === ALL || researchCase.programme === filters.programme) &&
    (filters.stage === ALL || researchCase.stage === filters.stage) &&
    (filters.attention === ALL || row.attention === filters.attention)
  );
};

/** What the student is working on, e.g. "Final Thesis v3 · Internal review". */
const workSummary = (row: AcademicCaseRow) => {
  const stage = STAGE_LABELS[row.researchCase.stage];
  return row.currentVersion && row.researchCase.stage !== 'title_approval' ? `${versionLabel(row.currentVersion)} · ${stage}` : stage;
};

/** Students and cases in the caller's academic context (Figma AI02). */
export function AcademicStudentsScreen({ links }: LinksProps) {
  const user = useCurrentUser();
  const cases = useAcademicCases();
  const [filters, setFilters] = useState<Filters>(EMPTY);
  const [page, setPage] = useState(1);
  const rows = useMemo(() => cases.data ?? [], [cases.data]);
  const filtered = useMemo(() => rows.filter((row) => matches(row, filters)), [rows, filters]);
  const programmes = useMemo(() => [...new Set(rows.map((row) => row.researchCase.programme))].sort(), [rows]);
  const stages = useMemo(() => [...new Set(rows.map((row) => row.researchCase.stage))], [rows]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const update = (patch: Partial<Filters>) => {
    setFilters((previous) => ({ ...previous, ...patch }));
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={TEXT.title} description={user.role === 'HOD' ? TEXT.description.department : TEXT.description.supervision} />
      <QueryView query={cases} loading={<SkeletonList rows={4} />} isEmpty={(list) => list.length === 0} empty={<EmptyState icon="students" title={TEXT.emptyTitle} description={TEXT.emptyText} />}>
        {() => (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
              <Input aria-label={TEXT.search} placeholder={TEXT.search} leftIcon="search" value={filters.search} onChange={(event) => update({ search: event.target.value })} />
              <Select
                aria-label={TEXT.programme}
                options={[{ value: ALL, label: TEXT.allProgrammes }, ...programmes.map((value) => ({ value, label: value }))]}
                value={filters.programme}
                onChange={(event) => update({ programme: event.target.value })}
              />
              <Select<CaseStage | typeof ALL>
                aria-label={TEXT.stage}
                options={[{ value: ALL, label: TEXT.allStages }, ...stages.map((value) => ({ value, label: STAGE_LABELS[value] }))]}
                value={filters.stage}
                onChange={(event) => update({ stage: event.target.value })}
              />
              <Select<Attention | typeof ALL>
                aria-label={TEXT.attention}
                options={[{ value: ALL, label: TEXT.allAttention }, ...(Object.keys(ATTENTION_LABELS) as Attention[]).map((value) => ({ value, label: ATTENTION_LABELS[value] }))]}
                value={filters.attention}
                onChange={(event) => update({ attention: event.target.value })}
              />
            </div>
            <p className="self-end type-label text-fg-muted" aria-live="polite">
              {TEXT.count(filtered.length)}
            </p>
            {filtered.length === 0 ? (
              <EmptyState filtered title={TEXT.filteredTitle} onClearFilters={() => update(EMPTY)} />
            ) : (
              <>
                <ol key={current} className="stagger flex flex-col gap-3">
                  {visible.map((row, index) => (
                    <li key={row.researchCase.id} style={staggerStyle(index)}>
                      <Card padding="lg" className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.4fr)_minmax(0,1fr)_auto] md:items-center">
                        <div className="flex items-center gap-4">
                          <Avatar name={row.researchCase.studentName} />
                          <div className="flex min-w-0 flex-col">
                            <span className="type-body-medium text-fg">{row.researchCase.studentName}</span>
                            <span className="type-label text-fg-muted">{row.researchCase.programme}</span>
                          </div>
                        </div>
                        <div className="flex flex-col">
                          <span className="type-body text-fg">{workSummary(row)}</span>
                          <span className="type-caption text-fg-muted">{ROLE_LABELS[row.role]}</span>
                        </div>
                        <DueBadge attention={row.attention} dueAt={row.dueAt} kind={row.work[0]?.kind} />
                        <Link to={links.case(row.researchCase.studentId, row.researchCase.id)} className={buttonClasses({ variant: 'secondary' })}>
                          {COMMON.openCase}
                        </Link>
                      </Card>
                    </li>
                  ))}
                </ol>
                <div className="flex flex-wrap items-center justify-end gap-4">
                  <span className="type-label text-fg-muted">{TEXT.rowsPerPage(PAGE_SIZE)}</span>
                  {pageCount > 1 && <Pagination page={current} pageCount={pageCount} onPageChange={setPage} />}
                </div>
              </>
            )}
          </div>
        )}
      </QueryView>
    </div>
  );
}
