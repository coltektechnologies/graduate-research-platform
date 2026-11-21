import { Navigate, Outlet } from "react-router-dom";
import { ROLE_HOME } from "@/app/layouts/navigation";
import { useSession } from "@/shared/hooks/useSession";
import type { RoleKey } from "@/shared/types/platform";

const HOME_BY_ROLE = ROLE_HOME as Record<RoleKey, string>;

export interface RoleGateProps {
  roles: readonly RoleKey[];
}

/** Shows child routes only to the listed roles. Others are sent to their own home. */
export function RoleGate({ roles }: RoleGateProps) {
  const { user } = useSession();
  if (!user) return null;
  if (!roles.includes(user.role))
    return <Navigate to={HOME_BY_ROLE[user.role]} replace />;
  return <Outlet />;
}
