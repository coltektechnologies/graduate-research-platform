import { Link } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import {
  actionOwnerLabel,
  attentionLabel,
  attentionTone,
  enrolmentStatusLabel,
  nextActionLabel,
  stageLabel,
  stageTone,
} from '@/shared/components/lifecycle';
import { Card, EmptyState, PageHeader, QueryView, StatusBadge, buttonClasses } from '@/shared/components/ui';
import { useAccess } from '@/shared/hooks/useAccess';
import { ApiError } from '@/shared/api';
import type { StudentEnrolmentView, StudentProfileView } from '../api/studentsApi';
import { STUDENTS_TEXT as TEXT } from '../content/students';
import { useStudentProfile } from '../hooks/useStudents';

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:items-baseline">
      <dt className="text-caption text-fg-muted">{label}</dt>
      <dd className="text-body font-medium text-fg">{value}</dd>
    </div>
  );
}

function EnrolmentCard({ enrolment, canOpenCase }: { enrolment: StudentEnrolmentView; canOpenCase: boolean }) {
  const researchCase = enrolment.researchCase;
  return (
    <Card padding="lg" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-body font-semibold text-fg">{enrolment.programme}</h3>
          {enrolment.department && <p className="text-caption text-fg-muted">{enrolment.department}</p>}
        </div>
        <StatusBadge tone={enrolment.status === 'active' ? 'success' : 'neutral'}>{enrolmentStatusLabel(enrolment.status)}</StatusBadge>
      </div>

      <p className="text-caption text-fg-muted">
        {[TEXT.cohortLabel(enrolment.cohortYear), ...enrolment.identifiers.map((item) => `${TEXT.identifierLabel(item.kind)} ${item.value}`)].join(' · ')}
      </p>

      {researchCase ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border p-3">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone={stageTone(researchCase.currentStage)}>{stageLabel(researchCase.currentStage)}</StatusBadge>
              {researchCase.attention !== 'normal' && (
                <StatusBadge tone={attentionTone(researchCase.attention)}>{attentionLabel(researchCase.attention)}</StatusBadge>
              )}
            </div>
            <p className="text-caption text-fg-muted">
              {researchCase.currentApprovedTitle ?? nextActionLabel(researchCase.nextAction)} · {actionOwnerLabel(researchCase.actionOwner)}
            </p>
          </div>
          <Link
            to={buildPath(PATHS.graduateSchool.researchCase, { caseId: researchCase.id })}
            className={buttonClasses({ variant: 'secondary', size: 'sm' })}
          >
            {TEXT.openCase}
          </Link>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-caption text-fg-muted">{TEXT.noCase}</p>
          {canOpenCase && enrolment.status === 'active' && (
            <Link
              to={`${PATHS.graduateSchool.activateResearchCase}?enrolmentId=${encodeURIComponent(enrolment.id)}`}
              className={buttonClasses({ variant: 'primary', size: 'sm' })}
            >
              {TEXT.activateCase}
            </Link>
          )}
        </div>
      )}
    </Card>
  );
}

function Profile({ student, canWrite }: { student: StudentProfileView; canWrite: boolean }) {
  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={student.name}
        description={TEXT.profile}
        breadcrumbs={[{ label: TEXT.title, to: PATHS.graduateSchool.students }, { label: student.name }]}
        actions={
          <StatusBadge tone={student.accountStatus === 'active' ? 'success' : 'warning'}>
            {TEXT.accountStatuses[student.accountStatus] ?? enrolmentStatusLabel(student.accountStatus)}
          </StatusBadge>
        }
      />

      <Card padding="lg">
        <h2 className="mb-5 text-body font-semibold text-fg">{TEXT.officialDetails}</h2>
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <Detail label={TEXT.officialName} value={student.name} />
          <Detail label={TEXT.accountStatus} value={TEXT.accountStatuses[student.accountStatus] ?? enrolmentStatusLabel(student.accountStatus)} />
          {student.membershipStatus && <Detail label={TEXT.membershipStatus} value={enrolmentStatusLabel(student.membershipStatus)} />}
        </dl>
      </Card>

      <section className="flex flex-col gap-4" aria-labelledby="student-enrolments-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="student-enrolments-heading" className="text-section font-semibold text-fg">
            {TEXT.enrolments}
          </h2>
          {canWrite && (
            <Link
              to={buildPath(PATHS.graduateSchool.studentEnrolment, { studentId: student.id })}
              className={buttonClasses({ variant: 'primary', size: 'sm' })}
            >
              {TEXT.addEnrolment}
            </Link>
          )}
        </div>
        {student.enrolments.length > 0 ? (
          <ul className="flex flex-col gap-4">
            {student.enrolments.map((enrolment) => (
              <li key={enrolment.id}>
                <EnrolmentCard enrolment={enrolment} canOpenCase={canWrite} />
              </li>
            ))}
          </ul>
        ) : (
          <Card padding="lg" muted>
            <p className="text-caption text-fg-muted">{TEXT.noEnrolments}</p>
          </Card>
        )}
      </section>

      <Card padding="lg" muted>
        <p className="text-caption text-fg-muted">{TEXT.institutionNote}</p>
      </Card>
    </div>
  );
}

export function GraduateSchoolStudentProfile({ studentId }: { studentId: string }) {
  const profile = useStudentProfile(studentId);
  const access = useAccess();
  const canWrite = access.hasRole('graduate_school_admin', 'graduate_school_staff');
  const notFound = profile.error instanceof ApiError && (profile.error.status === 404 || profile.error.status === 403);

  if ((profile.status === 'error' && notFound) || (profile.status === 'success' && profile.data === null)) {
    return (
      <EmptyState
        icon="students"
        title={TEXT.notFoundTitle}
        description={TEXT.notFoundText}
        action={
          <Link to={PATHS.graduateSchool.students} className={buttonClasses({ variant: 'secondary' })}>
            {TEXT.backToStudents}
          </Link>
        }
      />
    );
  }

  return <QueryView query={profile}>{(student) => (student ? <Profile student={student} canWrite={canWrite} /> : null)}</QueryView>;
}
