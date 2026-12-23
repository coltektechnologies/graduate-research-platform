import { PATHS } from "@/app/router/paths";
import type { RouteMeta } from "@/app/router/types";
import type { NavIconName } from "@/shared/components/icons";

/** One sidebar link. */
export interface NavItem extends Required<Pick<RouteMeta, "title" | "domain">> {
  id: string;
  icon: NavIconName;
  to: string;
  description: string;
  /** Shown in the mobile bottom navigation (up to four per role). */
  primary?: boolean;
  /** Only active on an exact path match. Use on dashboards. */
  end?: boolean;
  /** Other paths that also mark this item as active. */
  alsoActiveOn?: string[];
  /**
   * Backend role keys that use this item. Leave out to show it to everyone in
   * the workspace. Only applied when the session carries backend access.
   */
  access?: readonly string[];
}

/** A group of sidebar links, with an optional heading. */
export interface NavSection {
  id: string;
  /** Section heading. Leave empty for a single flat list. */
  label?: string;
  items: NavItem[];
}

/** Menu items keyed by id. */
export type NavCatalogue = Record<string, Omit<NavItem, "id">>;

/** Picks items from a catalogue in the given order. */
export const toItems = <C extends NavCatalogue>(
  catalogue: C,
  ids: readonly (keyof C & string)[],
): NavItem[] => ids.map((id) => ({ id, ...catalogue[id] }) as NavItem);

/** One section without a heading. */
export const flat = (items: NavItem[]): NavSection[] => [{ id: "main", items }];

/** Items every workspace shares. */
export const SHARED_ITEMS = {
  notifications: {
    icon: "notifications",
    title: "Notifications",
    to: PATHS.platform.notifications,
    domain: "platform",
    primary: true,
    description: "Updates on submissions, reviews and deadlines.",
  },
  support: {
    icon: "support",
    title: "Support",
    to: PATHS.platform.support,
    domain: "platform",
    description: "Raise and track support requests.",
  },
} as const satisfies NavCatalogue;
