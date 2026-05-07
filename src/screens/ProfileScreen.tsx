import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { useLocalShortcuts } from '../context/LocalShortcutContext';
import { colors } from '../theme/colors';

export function ProfileScreen() {
  const {
    shortcuts,
    userShortcuts,
    savedShortcutIds,
    workedForMeShortcutIds,
    reportedShortcutIds,
    isLoaded,
  } = useLocalShortcuts();
  const verifiedRoutes = shortcuts.filter((shortcut) => shortcut.verificationStatus !== 'Unverified').length;

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
      <View style={styles.headerCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>CM</Text>
        </View>
        <View style={styles.headerText}>
          <Text style={styles.name}>Chhito Contributor</Text>
          <Text style={styles.meta}>Verified local route tester</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <Stat label="Submitted" value={`${userShortcuts.length}`} />
        <Stat label="Saved" value={`${savedShortcutIds.length}`} />
      </View>

      <View style={styles.statsRow}>
        <Stat label="Worked" value={`${workedForMeShortcutIds.length}`} />
        <Stat label="Reported" value={`${reportedShortcutIds.length}`} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Local contribution profile</Text>
        <Text style={styles.bodyText}>
          {isLoaded
            ? 'Your Phase 2 activity is stored locally on this device. No login or backend sync is enabled yet.'
            : 'Loading local shortcut activity...'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Shortcut layer health</Text>
        <Text style={styles.bodyText}>
          {shortcuts.length} total shortcuts are available on the map, including {verifiedRoutes} verified demo routes and {userShortcuts.length} local unverified submissions.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Recent local submissions</Text>
        {userShortcuts.length === 0 ? (
          <Text style={styles.bodyText}>No local shortcuts submitted yet.</Text>
        ) : (
          userShortcuts.slice(0, 4).map((shortcut) => (
            <View key={shortcut.id} style={styles.shortcutRow}>
              <Text style={styles.shortcutName}>{shortcut.name}</Text>
              <Text style={styles.shortcutMeta}>{shortcut.verificationStatus} - {formatDate(shortcut.createdAt)}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function formatDate(value?: string) {
  if (!value) {
    return 'No date';
  }

  return new Date(value).toLocaleDateString();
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
  headerCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    padding: 16,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.text,
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  avatarText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '900',
  },
  headerText: {
    flex: 1,
  },
  name: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  meta: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    padding: 14,
  },
  statValue: {
    color: colors.green700,
    fontSize: 23,
    fontWeight: '900',
  },
  statLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
    padding: 16,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  bodyText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  shortcutRow: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    gap: 4,
    paddingTop: 10,
  },
  shortcutName: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  shortcutMeta: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
});
