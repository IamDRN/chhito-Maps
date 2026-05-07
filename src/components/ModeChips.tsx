import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { colors } from '../theme/colors';
import type { TravelMode } from '../types/shortcut';

const modeOptions: Array<{ label: string; value: TravelMode }> = [
  { label: 'Walk', value: 'walk' },
  { label: 'Bike/Scooter', value: 'bike' },
  { label: 'Car', value: 'car' },
];

type ModeChipsProps = {
  selectedMode: TravelMode;
  onSelect: (mode: TravelMode) => void;
};

export function ModeChips({ selectedMode, onSelect }: ModeChipsProps) {
  return (
    <View style={styles.row}>
      {modeOptions.map((mode) => {
        const isActive = mode.value === selectedMode;
        return (
          <TouchableOpacity
            key={mode.value}
            accessibilityRole="button"
            onPress={() => onSelect(mode.value)}
            style={[styles.chip, isActive && styles.activeChip]}
          >
            <Text style={[styles.chipText, isActive && styles.activeChipText]}>{mode.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  activeChip: {
    backgroundColor: colors.green100,
    borderColor: colors.green700,
  },
  chipText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  activeChipText: {
    color: colors.green900,
  },
});
