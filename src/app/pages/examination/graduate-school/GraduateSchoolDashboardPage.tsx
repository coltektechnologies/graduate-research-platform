import { PATHS } from '@/app/router/paths';
import { GraduateSchoolDashboard } from '@/features/examination/graduate-school';

export default function GraduateSchoolDashboardPage() {
  return (
    <GraduateSchoolDashboard
      destinations={{
        reviews: PATHS.graduateSchool.vetting,
        externalAssignments: PATHS.graduateSchool.externalDispatch,
        defenses: PATHS.graduateSchool.defenses,
        repository: PATHS.graduateSchool.repository,
      }}
    />
  );
}
