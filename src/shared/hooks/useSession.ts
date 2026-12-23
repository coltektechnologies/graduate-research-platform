import { createContext, useContext } from "react";
import type { RoleKey, SessionUser } from "@/shared/types/platform";

export interface SessionContextValue {
  /** Signed-in user, or null when signed out. */
  user: SessionUser | null;
  signOut: () => void;
  /** Local development only: switch to the sample account for a role. */
  switchRole: (role: RoleKey) => void;
  /** Opens another workspace from user.workspaces in this tab. */
  switchWorkspace: (workspaceId: string) => Promise<void>;
}

export const SessionContext = createContext<SessionContextValue | null>(null);

/** Read the signed-in user. Must be used inside <SessionProvider>. */
export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context)
    throw new Error("useSession must be used inside <SessionProvider>.");
  return context;
}

/** The signed-in user. Throws when called on a screen that allows signed-out access. */
export function useCurrentUser(): SessionUser {
  const { user } = useSession();
  if (!user) throw new Error("useCurrentUser needs a signed-in user.");
  return user;
}
