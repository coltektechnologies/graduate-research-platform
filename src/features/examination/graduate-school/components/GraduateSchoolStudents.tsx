import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { attentionLabel, attentionTone, enrolmentStatusLabel, stageLabel } from '@/shared/components/lifecycle';
import { Card, EmptyState, Input, PageHeader, QueryView, Select, StatusBadge, buttonClasses } from '@/shared/components/ui';
import { useAccess } from '@/shared/hooks/useAccess';
import type { StudentFilters } from '../api/studentsApi';
import { STUDENTS_TEXT as TEXT } from '../content/students';
import { useAcademicStructure, useStudents } from '../hooks/useStudents';

const ENROLMENT_STATUSES = ['active', 'completed', 'suspended', 'withdrawn'] as const;
const SEARCH_DELAY_MS = 300;

/** Waits until typing pauses before searching. */
function useDebounced(value: string): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), SEARCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [value]);
  return debounced;
}

export function GraduateSchoolStudents() {
  const [query, setQuery] = useState('');
  const [programmeId, setProgrammeId] = useState('');
  const [cohort, setCohort] = useState('');
  const [status, setStatus] = useState('');
  const search = useDebounced(query);
  const access = useAccess();
  const canAdd = access.hasRole('graduate_school_admin', 'graduate_school_staff');

  const filters: StudentFilters = {
    q: search,
    programmeId,
    cohortYear: /^\d{4}$/.test(cohort) ? Number(cohort) : undefined,
    status,
  };
  const students = useStudents(filters);
  const structure = useAcademicStructure();
  const filtered = Boolean(search || programmeId || cohort || status);

  const clearFilters = () => {
    setQuery('');
    setProgrammeId('');
    setCohort('');
    setStatus('');
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.title}
        description={TEXT.description}
        actions={
          canAdd ? (
            <Link to={PATHS.graduateSchool.intake} className={buttonClasses({ variant: 'primary', size: 'sm' })}>
              {TEXT.addStudent}
            </Link>
          ) : undefined
        }
      />

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(16rem,1fr)_repeat(3,minmax(9rem,auto))]">
        <Input
          aria-label={TEXT.search}
          leftIcon="search"
          placeholder={TEXT.search}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Select
          aria-label={TEXT.programme}
          options={[
            { value: '', label: `${TEXT.programme} · ${TEXT.allOptions}` },
            ...(structure.data?.programmes ?? []).map((item) => ({ value: item.id, label: item.name })),
          ]}
          value={programmeId}
          onChange={(event) => setProgrammeId(event.target.value)}
        />
        <Input
          aria-label={TEXT.cohort}
          placeholder={TEXT.cohort}
          inputMode="numeric"
          maxLength={4}
          value={cohort}
          onChange={(event) => setCohort(event.target.value.replace(/\D/g, ''))}
        />
        <Select
          aria-label={TEXT.status}
          options={[
            { value: '', label: `${TEXT.status} · ${TEXT.allOptions}` },
            ...ENROLMENT_STATUSES.map((value) => ({ value, label: enrolmentStatusLabel(value) })),
          ]}
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        />
      </div>

      <QueryView
        query={students}
        error={{ title: TEXT.errorTitle }}
        isEmpty={(list) => list.length === 0}
        empty={
          filtered ? (
            <EmptyState filtered title={TEXT.emptyTitle} description={TEXT.emptyDescription} onClearFilters={clearFilters} />
          ) : (
            <EmptyState icon="students" title={TEXT.noneTitle} description={TEXT.noneDescription} />
          )
        }
      >
        {(list) => (
          <ul className="flex flex-col gap-4">
            {list.map((student) => (
              <li key={student.id}>
                <Card
                  padding="md"
                  className="grid gap-3 md:grid-cols-[minmax(10rem,1fr)_minmax(10rem,1.15fr)_minmax(9rem,1fr)_minmax(7rem,auto)_6.5rem] md:items-center"
                >
                  <div className="min-w-0">
                    <h2 className="truncate text-body font-semibold text-fg">{student.name}</h2>
                    <p className="mt-1 text-micro text-fg-muted">
                      {student.cohortYear ? TEXT.cohortLabel(student.cohortYear) : '—'} · {TEXT.enrolmentsCount(student.enrolmentCount)}
                    </p>
                  </div>
                  <p className="text-body text-fg">{student.programme}</p>
                  <p className="text-caption text-fg-muted">{student.caseStage ? stageLabel(student.caseStage) : TEXT.noCase}</p>
                  {student.caseAttention ? (
                    <StatusBadge tone={attentionTone(student.caseAttention)}>{attentionLabel(student.caseAttention)}</StatusBadge>
                  ) : (
                    <StatusBadge tone="neutral">{enrolmentStatusLabel(student.enrolmentStatus)}</StatusBadge>
                  )}
                  <Link
                    to={buildPath(PATHS.graduateSchool.student, { studentId: student.id })}
                    className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
                  >
                    {TEXT.open}
                  </Link>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </QueryView>
    </div>
  );
}
