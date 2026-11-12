import type { ReactNode } from 'react';
import { ThemeProvider } from './ThemeProvider';

/**
 * Root provider composition. Add global providers (query client, auth session,
 * toasts…) here so App.tsx stays a one-liner.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}
