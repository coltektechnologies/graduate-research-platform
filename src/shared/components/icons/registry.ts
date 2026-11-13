/**
 * Central icon registry — the single place icons are chosen.
 * Developers import `Icon` (or a key from `ICONS`) instead of importing
 * from lucide-react / react-icons directly. To swap an icon app-wide,
 * change the mapping here.
 *
 * Navigation icons mirror the Figma "Icon" component set (outline, 1.75 stroke).
 */
import type { ComponentType, SVGProps } from 'react';
import {
  Archive,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  Clock,
  Download,
  Ellipsis,
  ExternalLink,
  Eye,
  File,
  FileCheck,
  FileText,
  Filter,
  GitMerge,
  GraduationCap,
  Info,
  Landmark,
  LayoutGrid,
  LoaderCircle,
  LogIn,
  LogOut,
  Mail,
  Menu,
  MessageSquareCheck,
  Minus,
  Monitor,
  Moon,
  PanelLeft,
  Plus,
  Podium,
  Search,
  SquareArrowOutUpRight,
  Sun,
  TriangleAlert,
  Upload,
  User,
  UserPlus,
  UserStar,
  Users,
  Bell,
  Building2,
  ImagePlus,
  KeyRound,
  Library,
  Lock,
  Send,
  ShieldCheck,
  Sparkles,
  X,
  createLucideIcon,
} from 'lucide-react';
import { TbMessageQuestion } from 'react-icons/tb';

export type IconComponent = ComponentType<
  SVGProps<SVGSVGElement> & { size?: number | string; strokeWidth?: number | string; title?: string }
>;

/** Circle-framed pulse — matches the Figma "Health" glyph (no direct lucide equivalent). */
const CirclePulse = createLucideIcon('CirclePulse', [
  ['circle', { cx: '12', cy: '12', r: '10', key: 'circle' }],
  ['path', { d: 'M5.5 12h2.75l1.75-3.5 3 7 1.75-3.5h3.75', key: 'pulse' }],
]);

/** Sidebar / module icons — keys match navigation items (see app/layouts/navigation.ts). */
export const NAV_ICONS = {
  // Group 1
  dashboard: LayoutGrid,
  researchCases: FileText,
  reviews: MessageSquareCheck,
  notifications: Bell,
  repository: Archive,
  support: CircleHelp,
  students: Users,
  externalAssignments: SquareArrowOutUpRight,
  // Group 2
  supervisors: UserPlus,
  defenses: Podium,
  administration: Landmark,
  users: Users,
  academicSetup: GraduationCap,
  workflow: GitMerge,
  audit: FileCheck,
  institutions: Landmark,
  // Group 3
  platform: UserStar,
  health: CirclePulse,
  settings: Sun,
  helpSupport: TbMessageQuestion,
} as const satisfies Record<string, IconComponent>;

/** Interface / action icons used by shared components. */
export const UI_ICONS = {
  menu: Menu,
  close: X,
  check: Check,
  plus: Plus,
  minus: Minus,
  search: Search,
  filter: Filter,
  more: Ellipsis,
  chevronDown: ChevronDown,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  chevronsUpDown: ChevronsUpDown,
  arrowRight: ArrowRight,
  trendUp: ArrowUpRight,
  trendDown: ArrowDownRight,
  external: ExternalLink,
  sidebar: PanelLeft,
  spinner: LoaderCircle,
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
  file: File,
  upload: Upload,
  download: Download,
  view: Eye,
  clock: Clock,
  mail: Mail,
  user: User,
  signIn: LogIn,
  signOut: LogOut,
  book: BookOpen,
  themeLight: Sun,
  themeDark: Moon,
  themeSystem: Monitor,
  shield: ShieldCheck,
  lock: Lock,
  key: KeyRound,
  library: Library,
  building: Building2,
  image: ImagePlus,
  send: Send,
  sparkles: Sparkles,
} as const satisfies Record<string, IconComponent>;

export const ICONS = { ...NAV_ICONS, ...UI_ICONS } as const;

export type NavIconName = keyof typeof NAV_ICONS;
export type UiIconName = keyof typeof UI_ICONS;
export type IconName = keyof typeof ICONS;
