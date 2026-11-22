import type { GraduateSchoolStudent, NewStudentEnrolment } from '@/features/examination/graduate-school/types/students';

let students: GraduateSchoolStudent[] = [
  {
    id: 'ama-osei',
    name: 'Ama Osei',
    email: 'ama.osei@uenr.edu.gh',
    studentIdentifier: 'UENR/MCS/24/0142',
    department: 'Computer Science & Informatics',
    profileStatus: 'Active',
    enrolments: [
      {
        id: 'ama-mphil-current',
        programme: 'MPhil Computer Science',
        cohort: '2024',
        admissionYear: '2024',
        academicYear: '2026/2027',
        indexNumber: 'UENR/MCS/24/0142',
        status: 'Active',
        school: 'School of Sciences',
        department: 'Computer Science & Informatics',
        semester: 'Semester 1',
        stage: 'Research active',
        attention: 'Normal',
        researchCase: 'Research case GR-2026-0142 · Internal review',
        isCurrent: true,
      },
      {
        id: 'ama-bsc-completed',
        programme: 'BSc Computer Science',
        cohort: '2020',
        admissionYear: '2020',
        academicYear: '2023/2024',
        indexNumber: 'UENR/BCS/20/0142',
        status: 'Completed',
        school: 'School of Sciences',
        department: 'Computer Science & Informatics',
        semester: 'Semester 2',
        stage: 'Completed 2023',
        attention: 'Normal',
        isCurrent: false,
      },
    ],
  },
  {
    id: 'daniel-mensah',
    name: 'Daniel Mensah',
    email: 'daniel.mensah@uenr.edu.gh',
    studentIdentifier: 'UENR/MCS/23/0098',
    department: 'Computer Science & Informatics',
    profileStatus: 'Active',
    enrolments: [
      {
        id: 'daniel-mphil-current',
        programme: 'MPhil Computer Science',
        cohort: '2023',
        admissionYear: '2023',
        academicYear: '2026/2027',
        indexNumber: 'UENR/MCS/23/0098',
        status: 'Active',
        school: 'School of Sciences',
        department: 'Computer Science & Informatics',
        semester: 'Semester 1',
        stage: 'Corrections',
        attention: 'Overdue',
        researchCase: 'Research case GR-2025-0098 · Corrections',
        isCurrent: true,
      },
    ],
  },
  {
    id: 'akosua-boateng',
    name: 'Akosua Boateng',
    email: 'akosua.boateng@uenr.edu.gh',
    studentIdentifier: 'UENR/PHD/24/0021',
    department: 'Computer Science & Informatics',
    profileStatus: 'Active',
    enrolments: [
      {
        id: 'akosua-phd-current',
        programme: 'PhD Computer Science',
        cohort: '2024',
        admissionYear: '2024',
        academicYear: '2026/2027',
        indexNumber: 'UENR/PHD/24/0021',
        status: 'Active',
        school: 'School of Sciences',
        department: 'Computer Science & Informatics',
        semester: 'Semester 1',
        stage: 'Title approval',
        attention: 'Action required',
        researchCase: 'Research case GR-2026-0021 · Title approval',
        isCurrent: true,
      },
    ],
  },
  {
    id: 'mavis-kusi',
    name: 'Mavis Kusi',
    email: 'mavis.kusi@uenr.edu.gh',
    studentIdentifier: 'UENR/MDS/22/0082',
    department: 'Data Science',
    profileStatus: 'Active',
    enrolments: [
      {
        id: 'mavis-mphil-completed',
        programme: 'MPhil Data Science',
        cohort: '2022',
        admissionYear: '2022',
        academicYear: '2024/2025',
        indexNumber: 'UENR/MDS/22/0082',
        status: 'Completed',
        school: 'School of Sciences',
        department: 'Data Science',
        semester: 'Semester 2',
        stage: 'Completed',
        attention: 'Normal',
        isCurrent: true,
      },
    ],
  },
];

let nextEnrolmentId = 1;
const listeners = new Set<() => void>();

export const getGraduateSchoolStudents = (): readonly GraduateSchoolStudent[] => students;

export const subscribeToGraduateSchoolStudents = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const addGraduateSchoolEnrolment = (studentId: string, enrolment: NewStudentEnrolment) => {
  const student = students.find((item) => item.id === studentId);
  if (!student) throw new Error(`Graduate School student "${studentId}" was not found.`);

  const duplicateIndex = students.some((item) =>
    item.enrolments.some((existing) => existing.indexNumber.toLowerCase() === enrolment.indexNumber.toLowerCase()),
  );
  if (duplicateIndex) throw new Error(`Index number "${enrolment.indexNumber}" is already in use.`);

  students = students.map((item) =>
    item.id === studentId
      ? {
          ...item,
          enrolments: [
            {
              ...enrolment,
              id: `mock-enrolment-${nextEnrolmentId++}`,
              stage: 'Enrolment created',
              attention: 'Normal',
              isCurrent: true,
            },
            ...item.enrolments.map((existing) => ({ ...existing, isCurrent: false })),
          ],
        }
      : item,
  );
  listeners.forEach((listener) => listener());
  const updatedStudent = students.find((item) => item.id === studentId);
  if (!updatedStudent) throw new Error(`Graduate School student "${studentId}" was not found after enrolment.`);
  return updatedStudent;
};
