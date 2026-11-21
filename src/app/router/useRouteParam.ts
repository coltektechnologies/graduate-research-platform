import { useParams } from 'react-router-dom';

/** Reads a required `:param` from the current route. */
export function useRouteParam(name: string): string {
  const value = useParams()[name];
  if (!value) throw new Error(`Route param "${name}" is missing.`);
  return value;
}
