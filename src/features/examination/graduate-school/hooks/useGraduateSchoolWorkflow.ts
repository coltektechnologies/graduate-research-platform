import { useSyncExternalStore } from 'react';
import { getGraduateSchoolWorkflow, subscribeToGraduateSchoolWorkflow } from '@/mocks/graduateSchoolWorkflows';

export function useGraduateSchoolWorkflow() {
  return useSyncExternalStore(
    subscribeToGraduateSchoolWorkflow,
    getGraduateSchoolWorkflow,
    getGraduateSchoolWorkflow,
  );
}
