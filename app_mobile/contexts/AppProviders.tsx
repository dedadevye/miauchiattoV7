import type { PropsWithChildren } from 'react';

import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';

/**
 * Agrupa os providers globais do app.
 * Equivalente ao estado global de App.jsx no projeto web.
 */
export function AppProviders({ children }: PropsWithChildren) {
  return (
    <AuthProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </AuthProvider>
  );
}
