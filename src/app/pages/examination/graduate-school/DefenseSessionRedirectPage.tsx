import { Navigate, useParams } from 'react-router-dom';
import { PATHS, buildPath } from '@/app/router/paths';

/** Rescheduling, re-defense and session actions now live on the session page itself. */
export default function DefenseSessionRedirectPage() {
  const { defenseId } = useParams();
  return <Navigate replace to={defenseId ? buildPath(PATHS.graduateSchool.defense, { defenseId }) : PATHS.graduateSchool.defenses} />;
}
