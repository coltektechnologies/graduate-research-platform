import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { Card, PageHeader, StatusBadge, buttonClasses } from '@/shared/components/ui';
import { useGraduateSchoolStudents } from '../hooks/useGraduateSchoolStudents';
import { STUDENTS_TEXT as TEXT } from '../content/students';

export function GraduateSchoolStudentProfile({ studentId }: { studentId: string }) {
  const students = useGraduateSchoolStudents();
  const student = students.find((item) => item.id === studentId);

  if (!student) {
    return (
      <Card padding="lg" className="flex flex-col items-start gap-4">
        <h1 className="text-section font-semibold text-fg">{TEXT.notFoundTitle}</h1>
        <Link to={PATHS.graduateSchool.students} className={buttonClasses({ variant: 'secondary' })}>
          {TEXT.backToStudents}
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={student.name}
        description={TEXT.profile}
        breadcrumbs={[{ label: TEXT.title, to: PATHS.graduateSchool.students }, { label: student.name }]}
        actions={<StatusBadge tone={student.profileStatus === 'Active' ? 'success' : 'neutral'}>{student.profileStatus}</StatusBadge>}
      />

      <Card padding="lg">
        <h2 className="mb-5 text-body font-semibold text-fg">{TEXT.officialDetails}</h2>
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <div className="grid gap-1 sm:grid-cols-[7rem_1fr] sm:items-baseline">
            <dt className="text-caption text-fg-muted">{TEXT.institutionalEmail}</dt>
            <dd className="text-body font-medium text-fg">{student.email}</dd>
          </div>
          <div className="grid gap-1 sm:grid-cols-[7rem_1fr] sm:items-baseline">
            <dt className="text-caption text-fg-muted">{TEXT.studentIdentifier}</dt>
            <dd className="text-body font-medium text-fg">{student.studentIdentifier}</dd>
          </div>
          <div className="grid gap-1 sm:grid-cols-[7rem_1fr] sm:items-baseline">
            <dt className="text-caption text-fg-muted">{TEXT.department}</dt>
            <dd className="text-body font-medium text-fg">{student.department}</dd>
          </div>
          <div className="grid gap-1 sm:grid-cols-[7rem_1fr] sm:items-baseline">
            <dt className="text-caption text-fg-muted">{TEXT.profileStatus}</dt>
            <dd className="text-body font-medium text-fg">{student.profileStatus}</dd>
          </div>
        </dl>
      </Card>

      <section className="flex flex-col gap-4" aria-labelledby="student-enrolments-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="student-enrolments-heading" className="text-section font-semibold text-fg">
            {TEXT.enrolments}
          </h2>
          <Link
            to={buildPath(PATHS.graduateSchool.studentEnrolment, { studentId: student.id })}
            className={buttonClasses({ variant: 'primary', size: 'sm' })}
          >
            {TEXT.addEnrolment}
          </Link>
        </div>
        <ul className="flex flex-col gap-4">
          {student.enrolments.map((enrolment) => (
            <li key={enrolment.id}>
              <Card padding="lg" className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-body font-semibold text-fg">{enrolment.programme}</h3>
                  {enrolment.isCurrent ? (
                    <StatusBadge tone="success">{TEXT.currentEnrolment}</StatusBadge>
                  ) : (
                    <StatusBadge tone="neutral">{TEXT.completed} {enrolment.cohort}</StatusBadge>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <p className="text-caption text-fg-muted">
                    {TEXT.cohortDetails(enrolment.cohort, enrolment.academicYear, enrolment.indexNumber)}
                  </p>
                  {enrolment.isCurrent && (
                    <Link
                      to={PATHS.graduateSchool.researchCases}
                      className="text-caption font-medium text-primary hover:text-primary-hover"
                    >
                      {TEXT.openCase}
                    </Link>
                  )}
                </div>
                {enrolment.researchCase && <p className="text-body text-fg">{enrolment.researchCase}</p>}
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <Card padding="lg" muted>
        <p className="text-caption text-fg-muted">{TEXT.institutionNote}</p>
      </Card>
    </div>
  );
}
