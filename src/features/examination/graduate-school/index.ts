// Public API for the graduate-school feature. Export only what other modules may consume.
export { GraduateSchoolAddEnrolment } from './components/GraduateSchoolAddEnrolment';
export { GraduateSchoolDashboard } from './components/GraduateSchoolDashboard';
export { GraduateSchoolStudentProfile } from './components/GraduateSchoolStudentProfile';
export { GraduateSchoolStudents } from './components/GraduateSchoolStudents';
export type {
  EnrolmentStatus,
  GraduateSchoolStudent,
  NewStudentEnrolment,
  StudentAttention,
  StudentEnrolment,
} from './types/students';
