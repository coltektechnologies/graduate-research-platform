import { PATHS } from "@/app/router/paths";
import {
  flat,
  SHARED_ITEMS,
  toItems,
  type NavCatalogue,
  type NavSection,
} from "./core";

/**
 * External examiner menu.
 * The order in EXAMINER_MENU is the order in the sidebar.
 */
const ITEMS = {
  dashboard: {
    icon: "dashboard",
    title: "Dashboard",
    to: PATHS.examiner.dashboard,
    end: true,
    domain: "examination",
    primary: true,
    description: "Your examination assignments at a glance.",
  },
  assignments: {
    icon: "externalAssignments",
    title: "Assignments",
    to: PATHS.examiner.assignments,
    domain: "examination",
    primary: true,
    description: "Theses assigned to you for examination.",
  },
  ...SHARED_ITEMS,
} as const satisfies NavCatalogue;

export const EXAMINER_MENU: NavSection[] = flat(
  toItems(ITEMS, ["dashboard", "assignments", "notifications", "support"]),
);
