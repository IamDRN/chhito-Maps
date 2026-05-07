import { AdminShell } from '../components/AdminShell';
import { getShortcuts } from '../lib/api';
import styles from './page.module.css';

export default async function DashboardPage() {
  const shortcuts = await getShortcuts().catch(() => []);
  const pending = shortcuts.filter((shortcut) => shortcut.status === 'PENDING').length;
  const verified = shortcuts.filter((shortcut) => shortcut.verificationStatus === 'ADMIN_VERIFIED').length;

  return (
    <AdminShell>
      <div className={styles.header}>
        <p className={styles.eyebrow}>Overview</p>
        <h2>Dashboard</h2>
      </div>
      <div className={styles.stats}>
        <Stat label="Total shortcuts" value={shortcuts.length} />
        <Stat label="Pending review" value={pending} />
        <Stat label="Admin verified" value={verified} />
      </div>
    </AdminShell>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className={styles.statCard}>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
