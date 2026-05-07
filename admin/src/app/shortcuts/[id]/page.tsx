import { AdminShell } from '../../../components/AdminShell';
import { getShortcuts } from '../../../lib/api';
import { ReviewActions } from './reviewActions';
import styles from './shortcutDetail.module.css';

export default async function ShortcutDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const shortcuts = await getShortcuts().catch(() => []);
  const shortcut = shortcuts.find((item) => item.id === id);

  return (
    <AdminShell>
      {!shortcut ? (
        <div className={styles.card}>Shortcut not found.</div>
      ) : (
        <>
          <p className={styles.eyebrow}>Shortcut review</p>
          <h2 className={styles.title}>{shortcut.name}</h2>
          <div className={styles.card}>
            <p><strong>Area:</strong> {shortcut.areaName}</p>
            <p><strong>Modes:</strong> {shortcut.supportedModes.join(', ')}</p>
            <p><strong>Condition:</strong> {shortcut.roadCondition}</p>
            <p><strong>Width:</strong> {shortcut.widthCategory}</p>
            <p><strong>Safety:</strong> {shortcut.safetyLevel}</p>
            <p><strong>Lighting:</strong> {shortcut.lightingCondition}</p>
            <p><strong>Best time:</strong> {shortcut.bestTimeToUse}</p>
            <p><strong>Instruction:</strong> {shortcut.landmarkInstruction}</p>
            <p><strong>Status:</strong> {shortcut.status}</p>
            <p><strong>Verification:</strong> {shortcut.verificationStatus}</p>
          </div>
          <ReviewActions shortcutId={shortcut.id} />
        </>
      )}
    </AdminShell>
  );
}
