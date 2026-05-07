import { useMemo, useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { useLocalShortcuts } from '../context/LocalShortcutContext';
import { colors } from '../theme/colors';
import type { PilotFeedbackType } from '../types/shortcut';

const feedbackTypes: Array<{ label: string; value: PilotFeedbackType }> = [
  { label: 'Route accuracy', value: 'route_accuracy' },
  { label: 'App usability', value: 'app_usability' },
  { label: 'Bug report', value: 'bug_report' },
  { label: 'Feature suggestion', value: 'feature_suggestion' },
];

export function PilotFeedbackScreen() {
  const { shortcuts, userShortcuts, pilotFeedback, createPilotFeedback, exportLocalData } = useLocalShortcuts();
  const [feedbackType, setFeedbackType] = useState<PilotFeedbackType>('route_accuracy');
  const [rating, setRating] = useState(4);
  const [message, setMessage] = useState('');
  const [testerArea, setTesterArea] = useState('');
  const [relatedShortcutId, setRelatedShortcutId] = useState<string | undefined>(undefined);

  const relatedShortcut = useMemo(
    () => shortcuts.find((shortcut) => shortcut.id === relatedShortcutId),
    [relatedShortcutId, shortcuts],
  );
  const canSubmit = message.trim().length >= 10;

  async function handleSubmit() {
    if (!canSubmit) {
      Alert.alert('Add more detail', 'Please write at least 10 characters of feedback.');
      return;
    }

    await createPilotFeedback({
      type: feedbackType,
      rating,
      message: message.trim(),
      relatedShortcutId,
      testerArea: testerArea.trim() || undefined,
    });

    setMessage('');
    Alert.alert('Feedback saved', 'Pilot feedback was saved locally for export.');
  }

  async function handleExport() {
    const json = exportLocalData();

    await Share.share({
      title: 'Chhito Maps local pilot export',
      message: json,
    });
  }

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Pilot testing mode</Text>
        <Text style={styles.title}>Pilot Feedback</Text>
        <Text style={styles.subtitle}>
          Collect tester notes locally during the 10-20 user pilot, then export everything as JSON for backend migration.
        </Text>
      </View>

      <View style={styles.statsRow}>
        <Stat label="Feedback" value={`${pilotFeedback.length}`} />
        <Stat label="Local routes" value={`${userShortcuts.length}`} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Feedback type</Text>
        <View style={styles.optionWrap}>
          {feedbackTypes.map((type) => {
            const active = type.value === feedbackType;
            return (
              <TouchableOpacity
                accessibilityRole="button"
                key={type.value}
                onPress={() => setFeedbackType(type.value)}
                style={[styles.optionChip, active && styles.optionChipActive]}
              >
                <Text style={[styles.optionText, active && styles.optionTextActive]}>{type.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Rating</Text>
        <View style={styles.ratingRow}>
          {[1, 2, 3, 4, 5].map((value) => {
            const active = value <= rating;
            return (
              <TouchableOpacity
                accessibilityRole="button"
                key={value}
                onPress={() => setRating(value)}
                style={[styles.ratingButton, active && styles.ratingButtonActive]}
              >
                <Text style={[styles.ratingText, active && styles.ratingTextActive]}>{value}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Related shortcut</Text>
        <View style={styles.optionWrap}>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setRelatedShortcutId(undefined)}
            style={[styles.optionChip, !relatedShortcutId && styles.optionChipActive]}
          >
            <Text style={[styles.optionText, !relatedShortcutId && styles.optionTextActive]}>General app feedback</Text>
          </TouchableOpacity>
          {shortcuts.slice(0, 8).map((shortcut) => {
            const active = shortcut.id === relatedShortcutId;
            return (
              <TouchableOpacity
                accessibilityRole="button"
                key={shortcut.id}
                onPress={() => setRelatedShortcutId(shortcut.id)}
                style={[styles.optionChip, active && styles.optionChipActive]}
              >
                <Text style={[styles.optionText, active && styles.optionTextActive]}>{shortcut.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {relatedShortcut ? <Text style={styles.helperText}>Selected: {relatedShortcut.area}</Text> : null}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Tester area</Text>
        <TextInput
          onChangeText={setTesterArea}
          placeholder="Example: Patan, Baneshwor, Kirtipur"
          placeholderTextColor={colors.muted}
          style={styles.input}
          value={testerArea}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Feedback</Text>
        <TextInput
          multiline
          onChangeText={setMessage}
          placeholder="What worked, what was confusing, or what should improve?"
          placeholderTextColor={colors.muted}
          style={styles.feedbackInput}
          textAlignVertical="top"
          value={message}
        />
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        onPress={handleSubmit}
        style={[styles.submitButton, !canSubmit && styles.disabledButton]}
      >
        <Text style={styles.submitText}>Save Feedback Locally</Text>
      </TouchableOpacity>

      <TouchableOpacity accessibilityRole="button" onPress={handleExport} style={styles.exportButton}>
        <Text style={styles.exportText}>Export Shortcuts + Feedback JSON</Text>
      </TouchableOpacity>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Recent feedback</Text>
        {pilotFeedback.length === 0 ? (
          <Text style={styles.helperText}>No pilot feedback saved yet.</Text>
        ) : (
          pilotFeedback.slice(0, 5).map((item) => (
            <View key={item.id} style={styles.feedbackRow}>
              <Text style={styles.feedbackTitle}>{labelForType(item.type)} - {item.rating}/5</Text>
              <Text style={styles.feedbackBody}>{item.message}</Text>
              <Text style={styles.helperText}>{new Date(item.createdAt).toLocaleString()}</Text>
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

function labelForType(type: PilotFeedbackType) {
  return feedbackTypes.find((item) => item.value === type)?.label ?? type;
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
    gap: 12,
    padding: 14,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  optionWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  optionChipActive: {
    backgroundColor: colors.green100,
    borderColor: colors.green700,
  },
  optionText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  optionTextActive: {
    color: colors.green900,
  },
  ratingRow: {
    flexDirection: 'row',
    gap: 8,
  },
  ratingButton: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  ratingButtonActive: {
    backgroundColor: colors.green700,
    borderColor: colors.green700,
  },
  ratingText: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: '900',
  },
  ratingTextActive: {
    color: colors.surface,
  },
  input: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    minHeight: 46,
    paddingHorizontal: 12,
  },
  feedbackInput: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    minHeight: 120,
    padding: 12,
  },
  submitButton: {
    alignItems: 'center',
    backgroundColor: colors.text,
    borderRadius: 8,
    paddingVertical: 15,
  },
  disabledButton: {
    opacity: 0.5,
  },
  submitText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '900',
  },
  exportButton: {
    alignItems: 'center',
    backgroundColor: colors.green700,
    borderRadius: 8,
    paddingVertical: 15,
  },
  exportText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '900',
  },
  helperText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 19,
  },
  feedbackRow: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    gap: 5,
    paddingTop: 10,
  },
  feedbackTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  feedbackBody: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 19,
  },
});
