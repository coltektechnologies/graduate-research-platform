import { Outlet } from 'react-router-dom';
import { useBackendErrors } from './useBackendErrors';

/** Route wrapper that shows backend errors for every page inside it. */
export function BackendErrors() {
  useBackendErrors();
  return <Outlet />;
}
