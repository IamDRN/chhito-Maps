import { useMemo } from 'react';
import { Dimensions, Image, PanResponder, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { colors } from '../theme/colors';
import type { ReportReason, Shortcut } from '../types/shortcut';

export type ShortcutSheetState = 'closed' | 'minimized' | 'expanded';

type ShortcutBottomSheetProps = {
  shortcut: Shortcut | null;
  sheetState: ShortcutSheetState;
  isSaved: boolean;
  isWorkedForMe: boolean;
  isReported: boolean;
  onClose: () => void;
  onDelete: (shortcut: Shortcut) => void;
  onExpand: () => void;
  onMinimize: () => void;
  onReport: (shortcut: Shortcut, reason: Exclude<ReportReason, 'worked_for_me'>) => void;
  onSave: (shortcut: Shortcut) => void;
  onStartNavigation: (shortcut: Shortcut) => void;
  onWorkedForMe: (shortcut: Shortcut) => void;
};

const expandedMaxHeight = Math.round(Dimensions.get('window').height * 0.4);

export function ShortcutBottomSheet({
  shortcut,
  sheetState,
  isSaved,
  isWorkedForMe,
  isReported,
  onClose,
  onDelete,
  onExpand,
  onMinimize,
  onReport,
  onSave,
  onStartNavigation,
  onWorkedForMe,
}: ShortcutBottomSheetProps) {
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) => gesture.dy > 10 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dy > 55) {
            if (sheetState === 'expanded') {
              onMinimize();
            } else {
              onClose();
            }
          }
        },
      }),
    [onClose, onMinimize, sheetState],
  );

  if (!shortcut || sheetState === 'closed') {
    return null;
  }

  if (sheetState === 'minimized') {
    return (
      <View style={styles.minimizedCard}>
        <View style={styles.minimizedHeader}>
          <View style={styles.titleBlock}>
            <Text style={styles.area}>{shortcut.area}</Text>
            <Text numberOfLines={1} style={styles.title}>{shortcut.name}</Text>
          </View>
          <TouchableOpacity accessibilityLabel="Close shortcut details" accessibilityRole="button" onPress={onClose} style={styles.iconButton}>
            <Text style={styles.iconButtonText}>X</Text>
          </TouchableOpacity>
        </View>

        <Text numberOfLines={1} style={styles.compactDetail}>
          {shortcut.timeSaved} - {shortcut.condition} - {shortcut.safetyWarning}
        </Text>

        <View style={styles.compactActions}>
          <TouchableOpacity accessibilityRole="button" onPress={() => onStartNavigation(shortcut)} style={styles.primaryCompactButton}>
            <Text style={styles.primaryCompactText}>Start Navigation</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" onPress={onExpand} style={styles.secondaryCompactButton}>
            <Text style={styles.secondaryCompactText}>View More</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.sheet}>
      <View {...panResponder.panHandlers} style={styles.dragArea}>
        <View style={styles.handle} />
      </View>

      <ScrollView contentContainerStyle={styles.sheetContent} nestedScrollEnabled showsVerticalScrollIndicator>
        <View style={styles.headerRow}>
          <View style={styles.titleBlock}>
            <Text style={styles.area}>{shortcut.area}</Text>
            <Text style={styles.title}>{shortcut.name}</Text>
          </View>
          <View style={styles.headerButtons}>
            <TouchableOpacity accessibilityRole="button" onPress={onMinimize} style={styles.iconButton}>
              <Text style={styles.iconButtonText}>_</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityLabel="Close shortcut details" accessibilityRole="button" onPress={onClose} style={styles.iconButton}>
              <Text style={styles.iconButtonText}>X</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.badgeRow}>
          {shortcut.supportedModes.map((mode) => (
            <Text key={mode} style={styles.modeBadge}>{modeLabel(mode)}</Text>
          ))}
          <Text style={styles.verifiedBadge}>{shortcut.verificationStatus}</Text>
          {shortcut.reviewStatus ? <Text style={styles.reviewBadge}>{shortcut.reviewStatus}</Text> : null}
          {shortcut.isUserCreated ? <Text style={styles.localBadge}>Your shortcut</Text> : null}
        </View>

        {shortcut.photoUris && shortcut.photoUris.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.photoRail}>
            {shortcut.photoUris.map((uri) => (
              <Image key={uri} source={{ uri }} style={styles.photo} />
            ))}
          </ScrollView>
        ) : null}

        <View style={styles.detailGrid}>
          <Detail label="Time saved" value={shortcut.timeSaved} />
          <Detail label="Road condition" value={shortcut.condition} />
          <Detail label="Safety" value={`${shortcut.safetyLevel}: ${shortcut.safetyWarning}`} />
          <Detail label="Landmark direction" value={shortcut.landmarkInstruction} />
          {shortcut.roadWidth ? <Detail label="Road width" value={shortcut.roadWidth} /> : null}
          {shortcut.lightingCondition ? <Detail label="Lighting" value={shortcut.lightingCondition} /> : null}
          {shortcut.bestTimeToUse ? <Detail label="Best time" value={shortcut.bestTimeToUse} /> : null}
          <Detail
            label="Local activity"
            value={`${shortcut.workedForMeCount ?? 0} worked-for-me, ${shortcut.reportCount ?? 0} reports`}
          />
          {shortcut.createdAt ? <Detail label="Created" value={new Date(shortcut.createdAt).toLocaleDateString()} /> : null}
        </View>

        <View style={styles.actions}>
          <ActionButton label="Start Navigation" onPress={() => onStartNavigation(shortcut)} variant="primary" />
          <ActionButton label={isSaved ? 'Saved' : 'Save'} onPress={() => onSave(shortcut)} />
          <ActionButton
            label={isWorkedForMe ? 'Worked for me' : 'Worked for me'}
            onPress={() => onWorkedForMe(shortcut)}
          />
          <ActionButton label="Route blocked" onPress={() => onReport(shortcut, 'blocked')} variant="warning" />
          <ActionButton label="Unsafe" onPress={() => onReport(shortcut, 'unsafe')} variant="warning" />
          <ActionButton label="Private road" onPress={() => onReport(shortcut, 'private_road')} variant="warning" />
          <ActionButton label="Wrong information" onPress={() => onReport(shortcut, 'wrong_information')} variant="warning" />
          {isReported ? <Text style={styles.reportedText}>You have report activity saved for this route.</Text> : null}
          {shortcut.isUserCreated ? (
            <ActionButton label="Delete" onPress={() => onDelete(shortcut)} variant="danger" />
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailItem}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function ActionButton({
  label,
  onPress,
  variant = 'secondary',
}: {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'warning' | 'danger';
}) {
  const isPrimary = variant === 'primary';
  const isWarning = variant === 'warning';
  const isDanger = variant === 'danger';

  return (
    <TouchableOpacity
      accessibilityRole="button"
      onPress={onPress}
      style={[
        styles.actionButton,
        isPrimary && styles.primaryButton,
        isWarning && styles.warningButton,
        isDanger && styles.dangerButton,
      ]}
    >
      <Text
        style={[
          styles.actionText,
          isPrimary && styles.primaryText,
          isWarning && styles.warningText,
          isDanger && styles.dangerText,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function modeLabel(mode: Shortcut['supportedModes'][number]) {
  if (mode === 'bike') {
    return 'Bike/Scooter';
  }

  if (mode === 'walk') {
    return 'Walk';
  }

  return 'Car';
}

const styles = StyleSheet.create({
  minimizedCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    bottom: 14,
    elevation: 14,
    gap: 8,
    left: 14,
    padding: 12,
    position: 'absolute',
    right: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
  },
  minimizedHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  compactDetail: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  compactActions: {
    flexDirection: 'row',
    gap: 8,
  },
  primaryCompactButton: {
    alignItems: 'center',
    backgroundColor: colors.green700,
    borderRadius: 8,
    flex: 1,
    paddingVertical: 10,
  },
  primaryCompactText: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: '900',
  },
  secondaryCompactButton: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 10,
  },
  secondaryCompactText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    bottom: 0,
    elevation: 18,
    left: 0,
    maxHeight: expandedMaxHeight,
    padding: 16,
    position: 'absolute',
    right: 0,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
  },
  sheetContent: {
    paddingBottom: 10,
  },
  dragArea: {
    alignItems: 'center',
    paddingBottom: 8,
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: colors.border,
    borderRadius: 99,
    height: 4,
    width: 42,
  },
  headerRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  titleBlock: {
    flex: 1,
  },
  area: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
    marginTop: 3,
  },
  iconButton: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  iconButtonText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  modeBadge: {
    backgroundColor: colors.green50,
    borderRadius: 6,
    color: colors.green900,
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  verifiedBadge: {
    backgroundColor: '#eef2f8',
    borderRadius: 6,
    color: '#2c4f88',
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  localBadge: {
    backgroundColor: colors.green100,
    borderRadius: 6,
    color: colors.green900,
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  reviewBadge: {
    backgroundColor: colors.yellow50,
    borderRadius: 6,
    color: colors.yellow700,
    fontSize: 12,
    fontWeight: '800',
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  photoRail: {
    marginTop: 12,
  },
  photo: {
    backgroundColor: colors.background,
    borderRadius: 8,
    height: 86,
    marginRight: 10,
    width: 112,
  },
  detailGrid: {
    gap: 10,
    marginTop: 14,
  },
  detailItem: {
    gap: 3,
  },
  detailLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  detailValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },
  reportedText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 18,
    width: '100%',
  },
  actionButton: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  primaryButton: {
    backgroundColor: colors.green700,
    borderColor: colors.green700,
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
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  primaryText: {
    color: colors.surface,
  },
  warningText: {
    color: colors.yellow700,
  },
  dangerText: {
    color: colors.red700,
  },
});
