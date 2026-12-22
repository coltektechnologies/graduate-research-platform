import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { addGraduateSchoolEnrolment } from '@/mocks/graduateSchool';
import { Button, Card, Input, PageHeader, Select, buttonClasses } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { useGraduateSchoolStudents } from '../hooks/useGraduateSchoolStudents';
import {
  DEPARTMENT_OPTIONS,
  ENROLMENT_STATUS_OPTIONS,
  PROGRAMME_OPTIONS,
  SCHOOL_OPTIONS,
  SEMESTER_OPTIONS,
  STUDENTS_TEXT as TEXT,
} from '../content/students';
import type { EnrolmentStatus, NewStudentEnrolment } from '../types/students';

interface GraduateSchoolAddEnrolmentProps {
  studentId?: string;
}

const isEnrolmentStatus = (value: string): value is EnrolmentStatus =>
  ENROLMENT_STATUS_OPTIONS.some((option) => option.value === value);

export function GraduateSchoolAddEnrolment({ studentId }: GraduateSchoolAddEnrolmentProps) {
  const students = useGraduateSchoolStudents();
  const navigate = useNavigate();
  const toast = useToast();
  const [selectedStudentId, setSelectedStudentId] = useState(studentId ?? '');
  const [programme, setProgramme] = useState('PhD Computer Science');
  const [admissionYear, setAdmissionYear] = useState('2026');
  const [academicYear, setAcademicYear] = useState('2026/2027');
  const [indexNumber, setIndexNumber] = useState('');
  const [status, setStatus] = useState<EnrolmentStatus>('Active');
  const [school, setSchool] = useState('School of Sciences');
  const [department, setDepartment] = useState('Computer Science & Informatics');
  const [semester, setSemester] = useState('Semester 1');
  const [formError, setFormError] = useState('');
  const selectedStudent = students.find((student) => student.id === (studentId ?? selectedStudentId));
  const cancelPath = selectedStudent
    ? buildPath(PATHS.graduateSchool.student, { studentId: selectedStudent.id })
    : PATHS.graduateSchool.students;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedStudent) {
      setFormError(TEXT.missingProfile);
      return;
    }

    const isDuplicateIndex = students.some((student) =>
      student.enrolments.some((enrolment) => enrolment.indexNumber.toLowerCase() === indexNumber.trim().toLowerCase()),
    );
    if (isDuplicateIndex) {
      setFormError(TEXT.duplicateIndex);
      return;
    }

    const newEnrolment: NewStudentEnrolment = {
      programme,
      cohort: admissionYear,
      admissionYear,
      academicYear,
      indexNumber: indexNumber.trim(),
      status,
      school,
      department,
      semester,
    };
    const updatedStudent = addGraduateSchoolEnrolment(selectedStudent.id, newEnrolment);
    toast.success(TEXT.createdTitle, TEXT.createdDescription(updatedStudent.name));
    void navigate(buildPath(PATHS.graduateSchool.student, { studentId: updatedStudent.id }));
  };

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={TEXT.addEnrolmentTitle}
        description={TEXT.addEnrolmentDescription}
        breadcrumbs={[
          { label: TEXT.title, to: PATHS.graduateSchool.students },
          ...(selectedStudent
            ? [{ label: selectedStudent.name, to: buildPath(PATHS.graduateSchool.student, { studentId: selectedStudent.id }) }]
            : []),
          { label: TEXT.addEnrolmentTitle },
        ]}
        actions={<span className="rounded-pill bg-info-soft px-3 py-1.5 text-caption font-medium text-info">{TEXT.existingProfile}</span>}
      />

      {!studentId && (
        <Select
          label={TEXT.selectProfile}
          options={[
            { value: '', label: TEXT.findProfile },
            ...students.map((student) => ({ value: student.id, label: `${student.name} · ${student.studentIdentifier}` })),
          ]}
          value={selectedStudentId}
          onChange={(event) => {
            setSelectedStudentId(event.target.value);
            setFormError('');
          }}
          required
        />
      )}

      <Card padding="lg" className="border-info/20 bg-info-soft">
        {selectedStudent ? (
          <>
            <h2 className="text-body font-semibold text-info">{TEXT.profileFound(selectedStudent.name)}</h2>
            <p className="mt-2 text-body text-fg">{TEXT.profileReused}</p>
          </>
        ) : (
          <p className="text-body text-info">{TEXT.findProfile}</p>
        )}
      </Card>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Card padding="lg">
          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
            <Select
              label={TEXT.programmeField}
              options={PROGRAMME_OPTIONS}
              value={programme}
              onChange={(event) => setProgramme(event.target.value)}
              required
            />
            <Input
              label={TEXT.admissionYear}
              value={admissionYear}
              onChange={(event) => setAdmissionYear(event.target.value)}
              inputMode="numeric"
              required
            />
            <Input
              label={TEXT.academicYear}
              value={academicYear}
              onChange={(event) => setAcademicYear(event.target.value)}
              required
            />
            <Input
              label={TEXT.indexNumber}
              value={indexNumber}
              onChange={(event) => {
                setIndexNumber(event.target.value);
                setFormError('');
              }}
              required
            />
            <Select
              label={TEXT.enrolmentStatus}
              options={ENROLMENT_STATUS_OPTIONS}
              value={status}
              onChange={(event) => {
                if (isEnrolmentStatus(event.target.value)) setStatus(event.target.value);
              }}
              required
            />
            <Select
              label={TEXT.school}
              options={SCHOOL_OPTIONS}
              value={school}
              onChange={(event) => setSchool(event.target.value)}
              required
            />
            <Select
              label={TEXT.department}
              options={DEPARTMENT_OPTIONS}
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              required
            />
            <Select
              label={TEXT.semester}
              options={SEMESTER_OPTIONS}
              value={semester}
              onChange={(event) => setSemester(event.target.value)}
              required
            />
          </div>
          {formError && <p role="alert" className="mt-4 text-caption text-danger">{formError}</p>}
        </Card>

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <Card padding="md" muted>
            <p className="text-caption text-fg-muted">{TEXT.afterCreate}</p>
          </Card>
          <div className="flex flex-wrap justify-end gap-3">
            <Link to={cancelPath} className={buttonClasses({ variant: 'secondary' })}>
              {TEXT.cancel}
            </Link>
            <Button type="submit">{TEXT.create}</Button>
          </div>
        </div>
      </form>
    </div>
  );
}
