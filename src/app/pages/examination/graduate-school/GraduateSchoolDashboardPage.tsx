import { PATHS } from '@/app/router/paths';
import { GraduateSchoolDashboard } from '@/features/examination/graduate-school';

export default function GraduateSchoolDashboardPage() {
  return (
    <GraduateSchoolDashboard
      destinations={{
        reviews: PATHS.examination.submissionValidation,
        externalAssignments: PATHS.examination.externalAssignments,
        defenses: PATHS.examination.defenses,
        repository: PATHS.examination.repository,
      }}
    />
  );
}
