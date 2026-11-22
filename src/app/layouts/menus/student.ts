import { PATHS } from "@/app/router/paths";
import {
  flat,
  SHARED_ITEMS,
  toItems,
  type NavCatalogue,
  type NavSection,
} from "./core";

/**
 * Student menu.
 * The order in STUDENT_MENU is the order in the sidebar.
 */
const ITEMS = {
  dashboard: {
    icon: "dashboard",
    title: "Dashboard",
    to: PATHS.student.dashboard,
    end: true,
    domain: "lifecycle",
    primary: true,
    description: "Your current stage, next actions and timing context.",
  },
  researchCases: {
    icon: "researchCases",
    title: "Research cases",
    to: PATHS.student.researchCases,
    domain: "lifecycle",
    primary: true,
    description: "Your research case, submissions and versions.",
  },
  reviews: {
    icon: "reviews",
    title: "Reviews",
    to: PATHS.student.reviews,
    domain: "lifecycle",
    primary: true,
    description: "Feedback from supervisors and examiners.",
  },
  repository: {
    icon: "repository",
    title: "Repository",
    to: PATHS.student.repository,
    domain: "examination",
    description: "Final thesis deposit and publication.",
  },
  ...SHARED_ITEMS,
} as const satisfies NavCatalogue;

export const STUDENT_MENU: NavSection[] = flat(
  toItems(ITEMS, [
    "dashboard",
    "researchCases",
    "reviews",
    "notifications",
    "repository",
    "support",
  ]),
);
