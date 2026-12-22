import { PATHS } from '@/app/router/paths';
import { AdministrationOverview } from '@/features/platform/institution-admin';

export default function AdministrationPage() {
  return (
    <AdministrationOverview
      links={{
        reports: PATHS.graduateSchool.reporting,
        escalations: PATHS.graduateSchool.escalations,
        exports: PATHS.graduateSchool.exports,
        support: PATHS.help.home,
      }}
    />
  );
}
