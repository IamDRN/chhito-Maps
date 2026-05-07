import Link from 'next/link';

import { AdminShell } from '../../components/AdminShell';
import { getPendingShortcuts } from '../../lib/api';
import styles from './pending.module.css';

export default async function PendingShortcutsPage() {
  const shortcuts = await getPendingShortcuts().catch(() => []);

  return (
    <AdminShell>
      <p className={styles.eyebrow}>Review queue</p>
      <h2 className={styles.title}>Pending Shortcuts</h2>
      <div className={styles.list}>
        {shortcuts.length === 0 ? <p className={styles.empty}>No pending shortcuts found.</p> : null}
        {shortcuts.map((shortcut) => (
          <Link className={styles.card} href={`/shortcuts/${shortcut.id}`} key={shortcut.id}>
            <div>
              <p className={styles.area}>{shortcut.areaName}</p>
              <h3>{shortcut.name}</h3>
            </div>
            <p>{shortcut.landmarkInstruction}</p>
            <span>{shortcut.supportedModes.join(', ')}</span>
          </Link>
        ))}
      </div>
    </AdminShell>
  );
}
