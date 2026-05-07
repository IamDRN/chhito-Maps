import { AdminShell } from '../../components/AdminShell';
import styles from './reports.module.css';

export default function ReportsPage() {
  return (
    <AdminShell>
      <p className={styles.eyebrow}>Moderation</p>
      <h2 className={styles.title}>Reports</h2>
      <div className={styles.card}>
        Report review UI is ready for the backend report list endpoint. The first backend routes can already accept reports through `POST /shortcuts/:id/report`.
      </div>
    </AdminShell>
  );
}
