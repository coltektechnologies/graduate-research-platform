import { PATHS } from "@/app/router/paths";
import {
  flat,
  SHARED_ITEMS,
  toItems,
  type NavCatalogue,
  type NavSection,
} from "./core";

/**
 * Internal academic menu for supervisors and heads of department.
 * The order in ACADEMIC_MENU is the order in the sidebar.
 */
const ITEMS = {
  dashboard: {
    icon: "dashboard",
    title: "Dashboard",
    to: PATHS.academic.dashboard,
    end: true,
    domain: "lifecycle",
    primary: true,
    description: "Supervision workload and items needing action.",
  },
  students: {
    icon: "students",
    title: "Students",
    to: PATHS.academic.students,
    domain: "lifecycle",
    primary: true,
    description: "Students you supervise or oversee.",
  },
  reviews: {
    icon: "reviews",
    title: "Reviews",
    to: PATHS.academic.reviews,
    domain: "lifecycle",
    primary: true,
    description: "Drafts and submissions waiting for your review.",
  },
  postDefense: {
    icon: "reviews",
    title: "Post-defense verification",
    to: PATHS.academic.postDefenseVerifications,
    domain: "examination",
    description: "Corrected final theses to verify after the defense.",
  },
  repository: {
    icon: "repository",
    title: "Repository",
    to: PATHS.academic.repository,
    domain: "examination",
    description: "Completed theses from your students.",
  },
  ...SHARED_ITEMS,
} as const satisfies NavCatalogue;

export const ACADEMIC_MENU: NavSection[] = flat(
  toItems(ITEMS, [
    "dashboard",
    "students",
    "reviews",
    "postDefense",
    "notifications",
    "repository",
    "support",
  ]),
);
