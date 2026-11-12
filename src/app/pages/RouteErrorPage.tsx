import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { StatusScreen } from './StatusScreen';

/** Router error boundary — catches loader, lazy-import and render errors. */
export function RouteErrorPage() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return <StatusScreen code={String(error.status)} title={error.statusText || 'Something went wrong'} description="Please try again." />;
  }

  const message = error instanceof Error ? error.message : undefined;
  return (
    <StatusScreen
      code="Error"
      title="Something went wrong"
      description={import.meta.env.DEV && message ? message : 'An unexpected error occurred. Please refresh the page.'}
    />
  );
}
