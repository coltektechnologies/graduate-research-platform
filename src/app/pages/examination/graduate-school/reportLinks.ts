import { PATHS } from '@/app/router/paths';
import { INSTITUTION_ADMIN_LINKS } from '@/app/pages/platform/institution-admin/links';
import type { InstitutionAdminLinks } from '@/features/platform/institution-admin';

/** The shared report screens, with breadcrumbs and links pointing at the Graduate School area. */
export const GRADUATE_SCHOOL_REPORT_LINKS: InstitutionAdminLinks = {
  ...INSTITUTION_ADMIN_LINKS,
  dashboard: PATHS.graduateSchool.administration,
  reports: PATHS.graduateSchool.reporting,
  exports: PATHS.graduateSchool.exports,
};
