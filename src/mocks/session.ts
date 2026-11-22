import { roleLabel } from '@/shared/config/roles';
import type { RoleKey, SessionUser } from '@/shared/types/platform';
import { MOCK_CONFIG } from './config';
import { createEmitter } from './db/emitter';
import { TEST_ACCOUNT_EMAILS } from './testAccounts';

/** One sample account per role. */
const SAMPLE_ACCOUNTS: SessionUser[] = [
  {
    id: 'usr_platform_admin',
    name: 'Kojo Owusu',
    email: 'kojo.owusu@coltektechnologies.io',
    role: 'PLATFORM_ADMIN',
    context: 'COLTEK',
    institutionId: null,
    avatarUrl: null,
    unreadNotifications: 4,
    mfaEnabled: true,
  },
  {
    id: 'usr_platform_support',
    name: 'Kojo Mensah',
    email: 'kojo.mensah@coltektechnologies.io',
    role: 'PLATFORM_SUPPORT',
    context: 'COLTEK',
    institutionId: null,
    avatarUrl: null,
    unreadNotifications: 2,
    mfaEnabled: true,
  },
  {
    id: 'usr_operations_viewer',
    name: 'Kwame A. Mensah',
    email: 'kwame.mensah@coltektechnologies.io',
    role: 'OPERATIONS_VIEWER',
    context: 'COLTEK',
    institutionId: null,
    avatarUrl: null,
    unreadNotifications: 0,
    mfaEnabled: false,
  },
  {
    id: 'usr_institution_admin',
    name: 'Adwoa Boateng',
    email: 'adwoa.boateng@uenr.edu.gh',
    role: 'INSTITUTION_ADMIN',
    context: 'UENR',
    institutionId: 'inst_uenr',
    avatarUrl: null,
    unreadNotifications: 7,
    mfaEnabled: true,
  },
  {
    id: 'usr_student',
    name: 'Frederick Owusu-Bonsu',
    email: 'frederick@uenr.edu.gh',
    role: 'STUDENT',
    context: 'UENR',
    institutionId: 'inst_uenr',
    avatarUrl: null,
    unreadNotifications: 3,
    mfaEnabled: false,
  },
  {
    id: 'usr_supervisor',
    name: 'Dr. Ama Mensah',
    email: 'ama.mensah@uenr.edu.gh',
    role: 'SUPERVISOR',
    context: 'UENR',
    institutionId: 'inst_uenr',
    avatarUrl: null,
    unreadNotifications: 5,
    mfaEnabled: false,
  },
  {
    id: 'usr_hod',
    name: 'Prof. Kwabena Asante',
    email: 'kwabena.asante@uenr.edu.gh',
    role: 'HOD',
    context: 'UENR',
    institutionId: 'inst_uenr',
    avatarUrl: null,
    unreadNotifications: 1,
    mfaEnabled: false,
  },
  {
    id: 'usr_graduate_school',
    name: 'Esi Kwarteng',
    email: 'esi.kwarteng@uenr.edu.gh',
    role: 'GRADUATE_SCHOOL_OFFICER',
    context: 'UENR',
    institutionId: 'inst_uenr',
    avatarUrl: null,
    unreadNotifications: 6,
    mfaEnabled: false,
  },
  {
    id: 'usr_examiner',
    name: 'Dr. Yaw Darko',
    email: 'yaw.darko@knust.edu.gh',
    role: 'EXAMINER',
    context: 'UENR',
    institutionId: 'inst_uenr',
    avatarUrl: null,
    unreadNotifications: 1,
    mfaEnabled: false,
  },
];

/**
 * Sample accounts used for sign-in. Roles listed in VITE_TEST_ACCOUNTS use the
 * tester's real email address instead of the sample one.
 */
export const MOCK_ACCOUNTS: SessionUser[] = SAMPLE_ACCOUNTS.map((account) => {
  const email = TEST_ACCOUNT_EMAILS[account.role];
  return email ? { ...account, email } : account;
});

/** Account used the first time the app opens. */
const DEFAULT_ROLE: RoleKey = 'STUDENT';

const accountForRole = (role: RoleKey): SessionUser =>
  MOCK_ACCOUNTS.find((account) => account.role === role) ?? MOCK_ACCOUNTS[0]!;

export const findAccountByEmail = (email: string): SessionUser | undefined =>
  MOCK_ACCOUNTS.find((account) => account.email.toLowerCase() === email.trim().toLowerCase());

interface StoredSession {
  user: SessionUser | null;
}

const readStored = (): SessionUser | null => {
  try {
    const raw = localStorage.getItem(MOCK_CONFIG.storageKeys.session);
    if (!raw) return accountForRole(DEFAULT_ROLE);
    const stored = JSON.parse(raw) as Partial<StoredSession> & { userId?: string | null };
    if (stored.user !== undefined) return stored.user;
    return MOCK_ACCOUNTS.find((account) => account.id === stored.userId) ?? null;
  } catch {
    return accountForRole(DEFAULT_ROLE);
  }
};

const writeStored = (user: SessionUser | null) => {
  try {
    localStorage.setItem(MOCK_CONFIG.storageKeys.session, JSON.stringify({ user } satisfies StoredSession));
  } catch {
    // Storage is unavailable; the session stays in memory only.
  }
};

const changes = createEmitter();
let currentUser: SessionUser | null = readStored();

/** Mock session store read by the session provider. */
export const sessionStore = {
  subscribe: changes.subscribe,
  getUser: (): SessionUser | null => currentUser,
  setUser: (user: SessionUser | null) => {
    currentUser = user;
    writeStored(user);
    changes.notify();
  },
  signInAs: (role: RoleKey) => sessionStore.setUser(accountForRole(role)),
  signOut: () => sessionStore.setUser(null),
};

/** Label for an account, e.g. "Platform Admin · COLTEK". */
export const describeAccount = (user: SessionUser): string => `${roleLabel(user.role)} · ${user.context}`;

/** @deprecated Read the signed-in user with useSession() instead. */
export const MOCK_SESSION_USER: SessionUser = accountForRole(DEFAULT_ROLE);
