import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { Card, Input, PageHeader, Select, StatusBadge, buttonClasses, type BadgeTone } from '@/shared/components/ui';
import { useGraduateSchoolStudents } from '../hooks/useGraduateSchoolStudents';
import type { GraduateSchoolStudent, StudentAttention } from '../types/students';
import { STUDENTS_TEXT as TEXT } from '../content/students';

const ATTENTION_TONE: Record<StudentAttention, BadgeTone> = {
  Normal: 'neutral',
  Overdue: 'danger',
  'Action required': 'warning',
};

const attentionOptions = [
  { value: TEXT.normal, label: TEXT.normal },
  { value: TEXT.overdue, label: TEXT.overdue },
  { value: TEXT.actionRequired, label: TEXT.actionRequired },
] as const;

const currentEnrolment = (student: GraduateSchoolStudent) =>
  student.enrolments.find((enrolment) => enrolment.isCurrent) ?? student.enrolments[0];

export function GraduateSchoolStudents() {
  const students = useGraduateSchoolStudents();
  const [query, setQuery] = useState('');
  const [programme, setProgramme] = useState('');
  const [cohort, setCohort] = useState('');
  const [attention, setAttention] = useState('');
  const [needsAttention, setNeedsAttention] = useState('');

  const currentEnrolments = students
    .map(currentEnrolment)
    .filter((enrolment): enrolment is NonNullable<typeof enrolment> => enrolment !== undefined);
  const programmes = [...new Set(currentEnrolments.map((enrolment) => enrolment.programme))];
  const cohorts = [...new Set(currentEnrolments.map((enrolment) => enrolment.cohort))].sort();
  const filteredStudents = students.filter((student) => {
    const enrolment = currentEnrolment(student);
    if (!enrolment) return false;
    const searchText = `${student.name} ${student.studentIdentifier} ${student.email} ${enrolment.indexNumber}`.toLowerCase();
    const matchesQuery = searchText.includes(query.trim().toLowerCase());
    const matchesProgramme = !programme || enrolment.programme === programme;
    const matchesCohort = !cohort || enrolment.cohort === cohort;
    const matchesAttention = !attention || enrolment.attention === attention;
    const matchesAttentionFilter =
      !needsAttention ||
      (needsAttention === 'yes' ? enrolment.attention !== 'Normal' : enrolment.attention === 'Normal');
    return matchesQuery && matchesProgramme && matchesCohort && matchesAttention && matchesAttentionFilter;
  });

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader title={TEXT.title} description={TEXT.description} />

      <div className="flex flex-col gap-3">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(16rem,1fr)_repeat(4,minmax(8rem,auto))]">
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
              ...programmes.map((item) => ({ value: item, label: item })),
            ]}
            value={programme}
            onChange={(event) => setProgramme(event.target.value)}
          />
          <Select
            aria-label={TEXT.cohort}
            options={[
              { value: '', label: `${TEXT.cohort} · ${TEXT.allOptions}` },
              ...cohorts.map((item) => ({ value: item, label: item })),
            ]}
            value={cohort}
            onChange={(event) => setCohort(event.target.value)}
          />
          <Select
            aria-label={TEXT.status}
            options={[
              { value: '', label: `${TEXT.status} · ${TEXT.allOptions}` },
              ...attentionOptions,
            ]}
            value={attention}
            onChange={(event) => setAttention(event.target.value)}
          />
          <Select
            aria-label={TEXT.attention}
            options={[
              { value: '', label: `${TEXT.attention} · ${TEXT.allOptions}` },
              { value: 'yes', label: TEXT.needsAttention },
              { value: 'no', label: TEXT.normal },
            ]}
            value={needsAttention}
            onChange={(event) => setNeedsAttention(event.target.value)}
          />
        </div>
        <div className="flex justify-end">
          <Link
            to={PATHS.lifecycle.newEnrolment}
            className={buttonClasses({ variant: 'primary', size: 'sm' })}
          >
            {TEXT.addEnrolment}
          </Link>
        </div>
      </div>

      {filteredStudents.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {filteredStudents.map((student) => {
            const enrolment = currentEnrolment(student);
            if (!enrolment) return null;

            return (
              <li key={student.id}>
                <Card padding="md" className="grid gap-3 md:grid-cols-[minmax(10rem,1fr)_minmax(10rem,1.15fr)_minmax(7rem,1fr)_minmax(7rem,auto)_6.5rem] md:items-center">
                  <div className="min-w-0">
                    <h2 className="truncate text-body font-semibold text-fg">{student.name}</h2>
                    <p className="mt-1 text-micro text-fg-muted">{student.studentIdentifier}</p>
                  </div>
                  <p className="text-body text-fg">{enrolment.programme}</p>
                  <p className="text-caption text-fg-muted">{enrolment.stage}</p>
                  <StatusBadge tone={ATTENTION_TONE[enrolment.attention]}>{enrolment.attention}</StatusBadge>
                  <Link
                    to={buildPath(PATHS.lifecycle.studentProfile, { studentId: student.id })}
                    className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'w-full' })}
                  >
                    {TEXT.open}
                  </Link>
                </Card>
              </li>
            );
          })}
        </ul>
      ) : (
        <Card padding="lg" className="flex flex-col items-center gap-2 py-12 text-center">
          <h2 className="text-section font-semibold text-fg">{TEXT.emptyTitle}</h2>
          <p className="text-body text-fg-muted">{TEXT.emptyDescription}</p>
        </Card>
      )}
    </div>
  );
}
