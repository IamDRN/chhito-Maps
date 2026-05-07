import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useLocalShortcuts } from '../context/LocalShortcutContext';
import { colors } from '../theme/colors';
import type { Shortcut } from '../types/shortcut';

export function AdminReviewScreen() {
  const { userShortcuts, updateShortcutReview, deleteShortcut } = useLocalShortcuts();
  const pendingShortcuts = userShortcuts.filter((shortcut) => (shortcut.reviewStatus ?? 'Pending') === 'Pending');
  const reviewedShortcuts = userShortcuts.filter((shortcut) => (shortcut.reviewStatus ?? 'Pending') !== 'Pending');

  async function handleApprove(shortcut: Shortcut) {
    await updateShortcutReview(shortcut.id, { reviewStatus: 'Approved', isHidden: false });
    Alert.alert('Approved', `${shortcut.name} is visible on the local map.`);
  }

  async function handleReject(shortcut: Shortcut) {
    await updateShortcutReview(shortcut.id, { reviewStatus: 'Rejected', isHidden: true });
    Alert.alert('Rejected', `${shortcut.name} is hidden from the local map.`);
  }

  async function handleVerified(shortcut: Shortcut) {
    await updateShortcutReview(shortcut.id, {
      reviewStatus: 'Approved',
      verificationStatus: 'Admin verified',
      isHidden: false,
    });
    Alert.alert('Verified', `${shortcut.name} is marked as admin verified.`);
  }

  async function handleHide(shortcut: Shortcut) {
    await updateShortcutReview(shortcut.id, { reviewStatus: 'Hidden', isHidden: true });
    Alert.alert('Hidden', `${shortcut.name} is hidden locally.`);
  }

  function handleDelete(shortcut: Shortcut) {
    Alert.alert('Delete local shortcut?', `Permanently delete ${shortcut.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteShortcut(shortcut.id),
      },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Local moderator tools</Text>
        <Text style={styles.title}>Admin Review</Text>
        <Text style={styles.subtitle}>Review locally submitted shortcuts before a backend moderation system exists.</Text>
      </View>

      <View style={styles.summaryRow}>
        <Summary label="Pending" value={`${pendingShortcuts.length}`} />
        <Summary label="Reviewed" value={`${reviewedShortcuts.length}`} />
        <Summary label="Total" value={`${userShortcuts.length}`} />
      </View>

      <Text style={styles.sectionTitle}>Pending shortcuts</Text>
      {pendingShortcuts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No pending local shortcuts.</Text>
        </View>
      ) : (
        pendingShortcuts.map((shortcut) => (
          <AdminShortcutCard
            key={shortcut.id}
            shortcut={shortcut}
            onApprove={handleApprove}
            onDelete={handleDelete}
            onHide={handleHide}
            onReject={handleReject}
            onVerified={handleVerified}
          />
        ))
      )}

      <Text style={styles.sectionTitle}>Reviewed shortcuts</Text>
      {reviewedShortcuts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>Reviewed local shortcuts will appear here.</Text>
        </View>
      ) : (
        reviewedShortcuts.map((shortcut) => (
          <AdminShortcutCard
            key={shortcut.id}
            shortcut={shortcut}
            onApprove={handleApprove}
            onDelete={handleDelete}
            onHide={handleHide}
            onReject={handleReject}
            onVerified={handleVerified}
          />
        ))
      )}
    </ScrollView>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

function AdminShortcutCard({
  shortcut,
  onApprove,
  onDelete,
  onHide,
  onReject,
  onVerified,
}: {
  shortcut: Shortcut;
  onApprove: (shortcut: Shortcut) => void;
  onDelete: (shortcut: Shortcut) => void;
  onHide: (shortcut: Shortcut) => void;
  onReject: (shortcut: Shortcut) => void;
  onVerified: (shortcut: Shortcut) => void;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleBlock}>
          <Text style={styles.cardMeta}>{shortcut.area}</Text>
          <Text style={styles.cardTitle}>{shortcut.name}</Text>
        </View>
        <Text style={styles.statusBadge}>{shortcut.reviewStatus ?? 'Pending'}</Text>
      </View>

      <Text style={styles.cardBody}>{shortcut.landmarkInstruction}</Text>
      <Text style={styles.cardMeta}>
        {shortcut.supportedModes.join(', ')} - {shortcut.condition} - {shortcut.roadWidth ?? 'Width not set'}
      </Text>
      <Text style={styles.cardMeta}>
        {shortcut.photoUris?.length ?? 0} photos - {shortcut.reportCount ?? 0} reports
      </Text>

      <View style={styles.actionRow}>
        <Action label="Approve" onPress={() => onApprove(shortcut)} />
        <Action label="Reject" onPress={() => onReject(shortcut)} variant="warning" />
        <Action label="Mark verified" onPress={() => onVerified(shortcut)} />
        <Action label="Hide" onPress={() => onHide(shortcut)} variant="warning" />
        <Action label="Delete" onPress={() => onDelete(shortcut)} variant="danger" />
      </View>
    </View>
  );
}

function Action({
  label,
  onPress,
  variant = 'default',
}: {
  label: string;
  onPress: () => void;
  variant?: 'default' | 'warning' | 'danger';
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.actionButton,
        variant === 'warning' && styles.warningButton,
        variant === 'danger' && styles.dangerButton,
      ]}
    >
      <Text
        style={[
          styles.actionText,
          variant === 'warning' && styles.warningText,
          variant === 'danger' && styles.dangerText,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    gap: 14,
    padding: 16,
    paddingTop: 58,
  },
  header: {
    gap: 5,
  },
  eyebrow: {
    color: colors.green700,
    fontSize: 12,
    fontWeight: '900',
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    padding: 14,
  },
  summaryValue: {
    color: colors.green700,
    fontSize: 22,
    fontWeight: '900',
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 4,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
    marginTop: 8,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '700',
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: 10,
    padding: 14,
  },
  cardHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  cardTitleBlock: {
    flex: 1,
  },
  cardMeta: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 18,
    textTransform: 'capitalize',
  },
  cardTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
    marginTop: 3,
  },
  statusBadge: {
    backgroundColor: colors.yellow50,
    borderRadius: 6,
    color: colors.yellow700,
    fontSize: 12,
    fontWeight: '900',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  cardBody: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionButton: {
    backgroundColor: colors.green50,
    borderColor: colors.green700,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  warningButton: {
    backgroundColor: colors.yellow50,
    borderColor: '#f0cda4',
  },
  dangerButton: {
    backgroundColor: '#fff0ed',
    borderColor: '#efb4a8',
  },
  actionText: {
    color: colors.green900,
    fontSize: 12,
    fontWeight: '900',
  },
  warningText: {
    color: colors.yellow700,
  },
  dangerText: {
    color: colors.red700,
  },
});
