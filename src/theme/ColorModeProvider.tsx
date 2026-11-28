import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';

/** Dark by default; the user's choice is remembered by next-themes in localStorage. */
export function ColorModeProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      {children}
    </ThemeProvider>
  );
}
