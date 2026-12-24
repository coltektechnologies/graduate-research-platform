import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';
import { ApiError } from '@/shared/api';
import { Button, Card, Input, PageHeader, Panel, SegmentedControl, Select, buttonClasses } from '@/shared/components/ui';
import { useToast } from '@/shared/hooks/useToast';
import { clearAcademicStructure } from '../api/structureApi';
import {
  createEnrolment,
  createStudent,
  type IdentifierKind,
  type NewEnrolmentInput,
} from '../api/studentsApi';
import { STUDENTS_TEXT as TEXT } from '../content/students';
import { useAcademicStructure, useInstitutionId, useStudentProfile, useStudents } from '../hooks/useStudents';

interface GraduateSchoolAddEnrolmentProps {
  /** Adds an enrolment to this student. Without it the screen is student intake. */
  studentId?: string;
}

type Mode = 'new' | 'existing';

interface Errors {
  student?: string;
  name?: string;
  email?: string;
  programme?: string;
  cohort?: string;
  form?: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const THIS_YEAR = new Date().getFullYear();

const errorMessage = (error: unknown): string => {
  // Show the backend's own words, with its reference, so they can be quoted to the backend team.
  if (error instanceof ApiError) {
    const text = error.serverMessage?.trim() || error.message;
    return error.requestId ? `${text} · Reference: ${error.requestId}` : text;
  }
  return error instanceof Error ? error.message : String(error);
};

/** Student intake (new or existing student) and adding an enrolment to a known student. */
export function GraduateSchoolAddEnrolment({ studentId }: GraduateSchoolAddEnrolmentProps) {
  const institutionId = useInstitutionId();
  const navigate = useNavigate();
  const toast = useToast();
  const structure = useAcademicStructure();
  const students = useStudents({});
  const fixedStudent = useStudentProfile(studentId);

  const [mode, setMode] = useState<Mode>(studentId ? 'existing' : 'new');
  const [selectedStudentId, setSelectedStudentId] = useState(studentId ?? '');
  const [officialName, setOfficialName] = useState('');
  const [email, setEmail] = useState('');
  const [programmeId, setProgrammeId] = useState('');
  const [cohort, setCohort] = useState(String(THIS_YEAR));
  const [identifierKind, setIdentifierKind] = useState<IdentifierKind>('index_number');
  const [identifier, setIdentifier] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  // Kept across retries of the same submission so the backend never creates twice.
  const studentKey = useRef(crypto.randomUUID());
  const enrolmentKey = useRef(crypto.randomUUID());
  const createdStudentId = useRef<string | null>(null);

  const studentName = studentId
    ? fixedStudent.data?.name
    : students.data?.find((item) => item.id === selectedStudentId)?.name;
  const programmes = (structure.data?.programmes ?? []).filter((item) => item.status === 'active');
  const isIntake = !studentId;

  const validate = (): Errors => {
    const next: Errors = {};
    if (mode === 'existing' && !(studentId ?? selectedStudentId)) next.student = TEXT.missingProfile;
    if (mode === 'new' && !officialName.trim()) next.name = TEXT.missingName;
    if (mode === 'new' && !EMAIL.test(email.trim())) next.email = TEXT.invalidEmail;
    if (!programmeId) next.programme = TEXT.missingProgramme;
    if (!/^\d{4}$/.test(cohort)) next.cohort = TEXT.invalidYear;
    return next;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const enrolment: NewEnrolmentInput = {
      programmeId,
      cohortYear: Number(cohort),
      identifier: identifier.trim() ? { kind: identifierKind, value: identifier } : undefined,
    };

    setSaving(true);
    try {
      let targetId = studentId ?? selectedStudentId;
      let name = studentName ?? '';

      if (mode === 'new') {
        if (!createdStudentId.current) {
          const created = await createStudent(institutionId, { officialName, institutionalEmail: email, programmeId }, studentKey.current);
          createdStudentId.current = created.id;
          name = created.officialName;
        }
        targetId = createdStudentId.current;
        name ||= officialName.trim();
      }

      try {
        await createEnrolment(institutionId, targetId, enrolment, enrolmentKey.current);
      } catch (error) {
        if (mode === 'new') {
          toast.warning(TEXT.studentCreatedTitle, TEXT.studentCreatedNoEnrolment(name));
          void navigate(buildPath(PATHS.graduateSchool.student, { studentId: targetId }));
          return;
        }
        throw error;
      }

      clearAcademicStructure();
      if (mode === 'new') toast.success(TEXT.studentCreatedTitle, TEXT.studentCreatedDescription(name));
      else toast.success(TEXT.createdTitle, TEXT.createdDescription(name));
      void navigate(buildPath(PATHS.graduateSchool.student, { studentId: targetId }));
    } catch (error) {
      setErrors({ form: errorMessage(error) });
    } finally {
      setSaving(false);
    }
  };

  const cancelPath = studentId ? buildPath(PATHS.graduateSchool.student, { studentId }) : PATHS.graduateSchool.students;
  const title = isIntake ? TEXT.intakeTitle : TEXT.addEnrolmentTitle;

  return (
    <div className="flex animate-rise flex-col gap-6">
      <PageHeader
        title={title}
        description={isIntake ? TEXT.intakeDescription : TEXT.addEnrolmentDescription}
        breadcrumbs={[
          { label: TEXT.title, to: PATHS.graduateSchool.students },
          ...(studentId && studentName ? [{ label: studentName, to: buildPath(PATHS.graduateSchool.student, { studentId }) }] : []),
          { label: title },
        ]}
      />

      {isIntake && (
        <SegmentedControl<Mode>
          ariaLabel={TEXT.intakeTitle}
          options={[
            { value: 'new', label: TEXT.modeNew },
            { value: 'existing', label: TEXT.modeExisting },
          ]}
          value={mode}
          onChange={(value) => {
            setMode(value);
            setErrors({});
          }}
        />
      )}

      {structure.status === 'success' && programmes.length === 0 && (
        <Panel tone="warning" size="sm">
          {TEXT.noProgrammes}
        </Panel>
      )}

      <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-6" noValidate>
        <Card padding="lg" className="flex flex-col gap-5">
          {mode === 'existing' && !studentId && (
            <Select
              label={TEXT.selectProfile}
              placeholder={TEXT.findProfile}
              options={(students.data ?? []).map((item) => ({ value: item.id, label: `${item.name} · ${item.programme}` }))}
              value={selectedStudentId}
              onChange={(event) => setSelectedStudentId(event.target.value)}
              error={errors.student}
              searchable
              required
            />
          )}
          {mode === 'existing' && (studentId ?? selectedStudentId) && <p className="text-caption text-fg-muted">{TEXT.profileReused}</p>}

          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
            {mode === 'new' && (
              <>
                <Input
                  label={TEXT.officialNameField}
                  value={officialName}
                  onChange={(event) => setOfficialName(event.target.value)}
                  error={errors.name}
                  maxLength={200}
                  required
                />
                <Input
                  label={TEXT.emailField}
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  hint={TEXT.emailHint}
                  error={errors.email}
                  maxLength={320}
                  required
                />
              </>
            )}
            <Select
              label={TEXT.programmeField}
              placeholder={TEXT.choose}
              options={programmes.map((item) => ({ value: item.id, label: `${item.name} (${item.code})` }))}
              value={programmeId}
              onChange={(event) => setProgrammeId(event.target.value)}
              error={errors.programme}
              disabled={structure.status !== 'success'}
              required
            />
            <Input
              label={TEXT.cohortYear}
              value={cohort}
              onChange={(event) => setCohort(event.target.value.replace(/\D/g, ''))}
              inputMode="numeric"
              maxLength={4}
              error={errors.cohort}
              required
            />
            <Select<IdentifierKind>
              label={TEXT.identifierKind}
              options={TEXT.identifierKinds.map((item) => ({ value: item.value, label: item.label }))}
              value={identifierKind}
              onChange={(event) => setIdentifierKind(event.target.value)}
            />
            <Input
              label={TEXT.identifierValue}
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              hint={TEXT.identifierHint}
              maxLength={64}
            />
          </div>
          {errors.form && (
            <p role="alert" className="text-caption text-danger">
              {errors.form}
            </p>
          )}
        </Card>

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <Card padding="md" muted>
            <p className="text-caption text-fg-muted">{TEXT.afterCreate}</p>
          </Card>
          <div className="flex flex-wrap justify-end gap-3">
            <Link to={cancelPath} className={buttonClasses({ variant: 'secondary' })}>
              {TEXT.cancel}
            </Link>
            <Button type="submit" loading={saving}>
              {mode === 'new' ? TEXT.createStudent : TEXT.create}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
