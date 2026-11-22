export type StudentAttention = 'Normal' | 'Overdue' | 'Action required';
export type EnrolmentStatus = 'Active' | 'Completed';

export interface StudentEnrolment {
  id: string;
  programme: string;
  cohort: string;
  admissionYear: string;
  academicYear: string;
  indexNumber: string;
  status: EnrolmentStatus;
  school: string;
  department: string;
  semester: string;
  stage: string;
  attention: StudentAttention;
  researchCase?: string;
  isCurrent: boolean;
}

export interface GraduateSchoolStudent {
  id: string;
  name: string;
  email: string;
  studentIdentifier: string;
  department: string;
  profileStatus: 'Active' | 'Inactive';
  enrolments: StudentEnrolment[];
}

export type NewStudentEnrolment = Omit<StudentEnrolment, 'id' | 'stage' | 'attention' | 'researchCase' | 'isCurrent'>;
