import { Navigate } from 'react-router-dom';
import { GS_ACCESS } from '@/app/layouts/menus/access';
import { sectionsForUser } from '@/app/layouts/navigation';
import { PATHS } from '@/app/router/paths';
import { GraduateSchoolDashboard } from '@/features/examination/graduate-school';
import { useAccess } from '@/shared/hooks/useAccess';
import { useSession } from '@/shared/hooks/useSession';

/** Roles whose work the pipeline dashboard summarises. */
const PIPELINE_ROLES = ['graduate_school_admin', 'graduate_school_staff', 'graduate_school_management', 'academic_coordinator'];

export default function DashboardPage() {
  const { user } = useSession();
  const access = useAccess();

  // Specialist roles (final approver, graduation, repository, …) start on their own queue.
  if (user && access.live && !access.hasRole(...PIPELINE_ROLES)) {
    const first = sectionsForUser(user)
      .flatMap((section) => section.items)
      .find((item) => item.to !== PATHS.graduateSchool.dashboard && item.to !== PATHS.help.home);
    if (first) return <Navigate to={first.to} replace />;
  }

  const allowed = (roles: readonly string[]) => !access.live || access.hasRole(...roles);
  return (
    <GraduateSchoolDashboard
      destinations={{
        reviews: allowed(GS_ACCESS.submissionValidation) ? PATHS.graduateSchool.vetting : null,
        externalAssignments: allowed(GS_ACCESS.externalExamination) ? PATHS.graduateSchool.externalDispatch : null,
        defenses: allowed(GS_ACCESS.defenses) ? PATHS.graduateSchool.defenses : null,
        repository: allowed(GS_ACCESS.repository) ? PATHS.graduateSchool.repository : null,
      }}
    />
  );
}
