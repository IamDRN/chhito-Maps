import Link from 'next/link';
import type { ReactNode } from 'react';

import styles from './AdminShell.module.css';

const navItems = [
  { href: '/', label: 'Dashboard' },
  { href: '/pending-shortcuts', label: 'Pending Shortcuts' },
  { href: '/reports', label: 'Reports' },
  { href: '/pilot-feedback', label: 'Pilot Feedback' },
];

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <main className={styles.shell}>
      <aside className={styles.sidebar}>
        <div>
          <p className={styles.eyebrow}>Chhito Maps</p>
          <h1 className={styles.title}>Admin</h1>
        </div>
        <nav className={styles.nav}>
          {navItems.map((item) => (
            <Link className={styles.navLink} href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <section className={styles.content}>{children}</section>
    </main>
  );
}
