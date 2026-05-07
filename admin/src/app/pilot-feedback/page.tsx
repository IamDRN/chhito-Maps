import { AdminShell } from '../../components/AdminShell';
import styles from '../reports/reports.module.css';

export default function PilotFeedbackPage() {
  return (
    <AdminShell>
      <p className={styles.eyebrow}>Pilot learning</p>
      <h2 className={styles.title}>Pilot Feedback</h2>
      <div className={styles.card}>
        Pilot feedback dashboard is ready for the backend feedback list endpoint. Mobile can already submit feedback through `POST /pilot-feedback`.
      </div>
    </AdminShell>
  );
}
