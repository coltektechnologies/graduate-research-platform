import { PATHS } from "@/app/router/paths";
import {
  flat,
  SHARED_ITEMS,
  toItems,
  type NavCatalogue,
  type NavSection,
} from "./core";
import { GS_ACCESS } from "./access";

/**
 * Graduate School menu.
 * The order in GRADUATE_SCHOOL_MENU is the order in the sidebar.
 */
const ITEMS = {
  dashboard: {
    icon: "dashboard",
    title: "Dashboard",
    to: PATHS.graduateSchool.dashboard,
    end: true,
    domain: "examination",
    primary: true,
    description: "Examination pipeline at a glance.",
  },
  students: {
    access: GS_ACCESS.students,
    icon: "students",
    title: "Students",
    to: PATHS.graduateSchool.students,
    domain: "lifecycle",
    primary: true,
    description: "Graduate students across the institution.",
  },
  researchCases: {
    access: GS_ACCESS.researchCases,
    icon: "researchCases",
    title: "Research cases",
    to: PATHS.graduateSchool.researchCases,
    domain: "lifecycle",
    primary: true,
    description: "Every active research case and its stage.",
  },
  supervisors: {
    access: GS_ACCESS.supervisors,
    icon: "supervisors",
    title: "Supervisors",
    to: PATHS.graduateSchool.supervisors,
    domain: "lifecycle",
    description: "Supervisory teams and workload.",
  },
  defenses: {
    access: GS_ACCESS.defenses,
    icon: "defenses",
    title: "Defenses",
    to: PATHS.graduateSchool.defenses,
    domain: "examination",
    description: "Scheduled viva voce sessions and outcomes.",
  },
  repository: {
    access: GS_ACCESS.repository,
    icon: "repository",
    title: "Repository",
    to: PATHS.graduateSchool.repository,
    domain: "examination",
    description: "Final deposits and case closure.",
  },
  administration: {
    access: GS_ACCESS.administration,
    icon: "administration",
    title: "Administration",
    to: PATHS.graduateSchool.administration,
    domain: "examination",
    description: "Intake, vetting, examiner approvals and closure.",
  },
  ...SHARED_ITEMS,
  support: { icon: 'support', title: 'Support', to: PATHS.help.home, domain: 'platform', description: 'Guides, request routing and support requests.' },
} as const satisfies NavCatalogue;

export const GRADUATE_SCHOOL_MENU: NavSection[] = flat(
  toItems(ITEMS, [
    "dashboard",
    "students",
    "researchCases",
    "supervisors",
    "defenses",
    "repository",
    "administration",
    "support",
  ]),
);
