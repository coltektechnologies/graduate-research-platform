import { PATHS } from "@/app/router/paths";
import {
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
  submissionValidation: {
    access: GS_ACCESS.submissionValidation,
    icon: "reviews",
    title: "Submission validation",
    to: PATHS.graduateSchool.vetting,
    domain: "examination",
    description: "Submitted theses awaiting Graduate School validation.",
  },
  externalExamination: {
    access: GS_ACCESS.externalExamination,
    icon: "externalAssignments",
    title: "External examination",
    to: PATHS.graduateSchool.externalDispatch,
    domain: "examination",
    description: "Dispatch, examiner invitations and reports.",
  },
  corrections: {
    access: GS_ACCESS.corrections,
    icon: "reviews",
    title: "Corrections",
    to: PATHS.graduateSchool.correctionCycles,
    domain: "examination",
    description: "Correction cycles from external reports, before the defense.",
  },
  defenses: {
    access: GS_ACCESS.defenses,
    icon: "defenses",
    title: "Defenses",
    to: PATHS.graduateSchool.defenses,
    domain: "examination",
    description: "Defense queue, sessions and outcomes.",
  },
  postDefense: {
    access: GS_ACCESS.corrections,
    icon: "reviews",
    title: "Post-defense corrections",
    to: PATHS.graduateSchool.postDefenseCorrections,
    domain: "examination",
    description: "Panel corrections, supervisor verification and clearance.",
  },
  finalApproval: {
    access: GS_ACCESS.finalApproval,
    icon: "audit",
    title: "Final approval",
    to: PATHS.graduateSchool.finalApprovals,
    domain: "examination",
    primary: true,
    description: "Academic final approval of corrected theses.",
  },
  graduation: {
    access: GS_ACCESS.graduation,
    icon: "academicSetup",
    title: "Graduation & holds",
    to: PATHS.graduateSchool.graduation,
    domain: "lifecycle",
    primary: true,
    description: "Graduation queue, institutional holds and records.",
  },
  repository: {
    access: GS_ACCESS.repository,
    icon: "repository",
    title: "Repository",
    to: PATHS.graduateSchool.repository,
    domain: "examination",
    primary: true,
    description: "Repository processing, publication and access.",
  },
  administration: {
    access: GS_ACCESS.reports,
    icon: "administration",
    title: "Reports & exports",
    to: PATHS.graduateSchool.administration,
    domain: "examination",
    description: "Operational reports, escalations and exports.",
  },
  ...SHARED_ITEMS,
  support: { icon: 'support', title: 'Support', to: PATHS.help.home, domain: 'platform', description: 'Guides, request routing and support requests.' },
} as const satisfies NavCatalogue;

export const GRADUATE_SCHOOL_MENU: NavSection[] = [
  { id: "overview", items: toItems(ITEMS, ["dashboard"]) },
  { id: "research", label: "Research", items: toItems(ITEMS, ["students", "researchCases", "supervisors"]) },
  {
    id: "examination",
    label: "Examination",
    items: toItems(ITEMS, ["submissionValidation", "externalExamination", "corrections", "defenses", "postDefense"]),
  },
  { id: "completion", label: "Completion", items: toItems(ITEMS, ["finalApproval", "graduation", "repository"]) },
  { id: "administration", label: "Administration", items: toItems(ITEMS, ["administration", "support"]) },
];
