import { useSyncExternalStore } from 'react';
import { getGraduateSchoolStudents, subscribeToGraduateSchoolStudents } from '@/mocks/graduateSchool';

export function useGraduateSchoolStudents() {
  return useSyncExternalStore(
    subscribeToGraduateSchoolStudents,
    getGraduateSchoolStudents,
    getGraduateSchoolStudents,
  );
}
