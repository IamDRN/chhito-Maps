'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { updateShortcutAction } from '../../../lib/api';
import styles from './shortcutDetail.module.css';

export function ReviewActions({ shortcutId }: { shortcutId: string }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function run(action: 'approve' | 'reject' | 'hide' | 'verify') {
    setIsLoading(true);
    await updateShortcutAction(shortcutId, action);
    setIsLoading(false);
    router.refresh();
  }

  return (
    <div className={styles.actions}>
      <button disabled={isLoading} onClick={() => run('approve')}>Approve</button>
      <button disabled={isLoading} onClick={() => run('reject')}>Reject</button>
      <button disabled={isLoading} onClick={() => run('hide')}>Hide</button>
      <button disabled={isLoading} onClick={() => run('verify')}>Verify</button>
    </div>
  );
}
