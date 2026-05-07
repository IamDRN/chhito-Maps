import type { ReactNode } from 'react';

import './globals.css';

export const metadata = {
  title: 'Chhito Maps Admin',
  description: 'Admin review dashboard for Chhito Maps',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
