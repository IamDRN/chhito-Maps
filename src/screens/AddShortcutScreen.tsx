import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import { useNavigation } from '@react-navigation/native';

import { useLocalShortcuts } from '../context/LocalShortcutContext';
import { colors } from '../theme/colors';
import type { Coordinate, TravelMode } from '../types/shortcut';

type CaptureMethod = 'gps' | 'manual';
type RecordingState = 'idle' | 'recording' | 'paused' | 'stopped';

const conditions = ['Paved', 'Narrow galli', 'Gravel', 'Muddy after rain', 'Stairs', 'Under construction'];
const widths = ['Walking only', 'Bike only', 'Small car possible', 'Two-way car possible'];
const safetyLevels = ['Safe', 'Caution', 'Unsafe'] as const;
const lightingOptions = ['Good lighting', 'Average', 'Dark at night', 'Unknown'];
const bestTimes = ['Any time', 'Daytime only', 'Avoid rush hour', 'Avoid after rain'];

const defaultPreviewRoute: Coordinate[] = [
  { latitude: 27.68771, longitude: 85.34264 },
  { latitude: 27.68844, longitude: 85.34174 },
  { latitude: 27.68928, longitude: 85.34076 },
  { latitude: 27.69027, longitude: 85.3395 },
  { latitude: 27.69131, longitude: 85.33866 },
  { latitude: 27.69239, longitude: 85.33795 },
];

const defaultRegion: Region = {
  latitude: 27.69005,
  longitude: 85.34028,
  latitudeDelta: 0.018,
  longitudeDelta: 0.018,
};

export function AddShortcutScreen() {
  const navigation = useNavigation();
  const { createShortcut } = useLocalShortcuts();
  const watchRef = useRef<Location.LocationSubscription | null>(null);

  const [captureMethod, setCaptureMethod] = useState<CaptureMethod>('gps');
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [routePoints, setRoutePoints] = useState<Coordinate[]>([]);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [recordingStatus, setRecordingStatus] = useState('Ready to record a GPS trail.');
  const [supportedModes, setSupportedModes] = useState<TravelMode[]>(['walk']);
  const [condition, setCondition] = useState(conditions[1]);
  const [width, setWidth] = useState(widths[1]);
  const [safety, setSafety] = useState<(typeof safetyLevels)[number]>('Caution');
  const [lighting, setLighting] = useState(lightingOptions[2]);
  const [bestTime, setBestTime] = useState(bestTimes[1]);
  const [shortcutName, setShortcutName] = useState('');
  const [areaName, setAreaName] = useState('');
  const [instruction, setInstruction] = useState('');
  const [notes, setNotes] = useState('');
  const [photoUris, setPhotoUris] = useState<string[]>([]);
  const [isPublicRoute, setIsPublicRoute] = useState(false);

  const previewRoute = routePoints.length > 1 ? routePoints : defaultPreviewRoute;
  const previewRegion = useMemo(() => getPreviewRegion(previewRoute), [previewRoute]);
  const hasRoute = routePoints.length > 1;
  const canSubmit =
    shortcutName.trim().length > 2 &&
    areaName.trim().length > 2 &&
    supportedModes.length > 0 &&
    condition.length > 0 &&
    width.length > 0 &&
    safety.length > 0 &&
    lighting.length > 0 &&
    bestTime.length > 0 &&
    instruction.trim().length > 12 &&
    photoUris.length > 0 &&
    isPublicRoute &&
    hasRoute;

  useEffect(() => {
    return () => {
      watchRef.current?.remove();
      watchRef.current = null;
    };
  }, []);

  async function handleStartRecording() {
    setCaptureMethod('gps');
    setGpsAccuracy(null);
    setRoutePoints([]);
    await beginLocationWatch();
  }

  async function beginLocationWatch() {
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== 'granted') {
      setRecordingState('idle');
      setRecordingStatus('Location permission is required to record a shortcut.');
      Alert.alert('Location permission needed', 'Enable location access to record shortcut routes with GPS.');
      return;
    }

    watchRef.current?.remove();
    setRecordingState('recording');
    setRecordingStatus('Recording route. Keep the phone steady in narrow gallis for better accuracy.');
    watchRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        distanceInterval: 5,
        timeInterval: 2000,
      },
      (position) => {
        setGpsAccuracy(position.coords.accuracy);
        setRoutePoints((points) => [
          ...points,
          {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
        ]);
      },
    );
  }

  function handlePauseRecording() {
    watchRef.current?.remove();
    watchRef.current = null;
    setRecordingState('paused');
    setRecordingStatus(`Recording paused with ${routePoints.length} GPS points captured.`);
  }

  async function handleResumeRecording() {
    await beginLocationWatch();
  }

  function handleStopRecording() {
    watchRef.current?.remove();
    watchRef.current = null;
    setRecordingState('stopped');
    setRecordingStatus(
      routePoints.length > 1
        ? `Captured ${routePoints.length} GPS points. Review the path and add local details.`
        : 'Recording stopped. Add more GPS points or switch to manual pinning.',
    );
  }

  function handleManualMode() {
    if (recordingState === 'recording' || recordingState === 'paused') {
      handleStopRecording();
    }

    setCaptureMethod('manual');
    setRoutePoints(defaultPreviewRoute);
    setGpsAccuracy(null);
    setRecordingState('stopped');
    setRecordingStatus('Manual draft route added. Drag/edit tools will come in the next build.');
  }

  function handleDiscardRecording() {
    watchRef.current?.remove();
    watchRef.current = null;
    setRoutePoints([]);
    setGpsAccuracy(null);
    setRecordingState('idle');
    setRecordingStatus('Recording discarded. Start again or add a manual draft.');
  }

  function handleToggleMode(nextMode: TravelMode) {
    setSupportedModes((current) => {
      if (current.includes(nextMode)) {
        return current.length === 1 ? current : current.filter((mode) => mode !== nextMode);
      }

      return [...current, nextMode];
    });
  }

  async function handlePickPhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Photo permission needed', 'Allow photo access to add proof for this shortcut.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsMultipleSelection: true,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.72,
      selectionLimit: 4,
    });

    if (result.canceled) {
      return;
    }

    setPhotoUris((current) => [...current, ...result.assets.map((asset) => asset.uri)].slice(0, 6));
  }

  async function handleTakePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('Camera permission needed', 'Allow camera access to capture proof for this shortcut.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.72,
    });

    if (result.canceled) {
      return;
    }

    setPhotoUris((current) => [...current, result.assets[0].uri].slice(0, 6));
  }

  function handleRemovePhoto(uri: string) {
    setPhotoUris((current) => current.filter((item) => item !== uri));
  }

  async function handleSubmit() {
    if (!canSubmit) {
      Alert.alert(
        'Add required details',
        'Please complete all required fields, capture or add a route, attach photo proof, and confirm the route is public.',
      );
      return;
    }

    try {
      await createShortcut({
        name: shortcutName.trim(),
        area: areaName.trim(),
        route: routePoints,
        supportedModes,
        condition,
        roadWidth: width,
        lightingCondition: lighting,
        bestTimeToUse: bestTime,
        safetyLevel: safety,
        safetyWarning: buildSafetyWarning(width, lighting, bestTime, notes),
        landmarkInstruction: instruction.trim(),
        photoUris,
      });

      Alert.alert(
        'Shortcut saved locally',
        `${shortcutName.trim()} is now visible on your map as an unverified shortcut.`,
        [{ text: 'Back to map', onPress: () => navigation.goBack() }],
      );
    } catch {
      Alert.alert('Could not save shortcut', 'Please try again. Your route is still on this screen.');
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>Community shortcut</Text>
          <Text style={styles.title}>Add a local route</Text>
          <Text style={styles.subtitle}>
            Record the path, mark who can use it, and describe it with landmarks people can actually find.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Route capture</Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={recordingState === 'recording' ? handleStopRecording : handleStartRecording}
              style={[styles.primaryButton, recordingState === 'recording' && styles.stopButton]}
            >
              <Text style={styles.primaryButtonText}>
                {recordingState === 'recording' ? 'Stop Recording' : 'Start Recording'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" onPress={handleManualMode} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Add manually</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              accessibilityRole="button"
              disabled={recordingState !== 'recording'}
              onPress={handlePauseRecording}
              style={[styles.secondaryButton, recordingState !== 'recording' && styles.disabledButton]}
            >
              <Text style={styles.secondaryButtonText}>Pause</Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              disabled={recordingState !== 'paused'}
              onPress={handleResumeRecording}
              style={[styles.secondaryButton, recordingState !== 'paused' && styles.disabledButton]}
            >
              <Text style={styles.secondaryButtonText}>Resume</Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              disabled={routePoints.length === 0}
              onPress={handleDiscardRecording}
              style={[styles.secondaryButton, routePoints.length === 0 && styles.disabledButton]}
            >
              <Text style={styles.secondaryButtonText}>Discard</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.statusText}>{recordingStatus}</Text>
          <View style={styles.metricRow}>
            <Metric label="GPS accuracy" value={formatAccuracy(gpsAccuracy)} />
            <Metric label="Points" value={`${routePoints.length}`} />
            <Metric label="State" value={recordingState} />
          </View>

          <View style={styles.mapPreview}>
            <MapView
              pointerEvents="none"
              provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
              region={previewRegion}
              style={StyleSheet.absoluteFill}
            >
              <Polyline
                coordinates={previewRoute}
                lineDashPattern={!hasRoute || captureMethod === 'manual' ? [8, 6] : undefined}
                strokeColor={supportedModes.includes('bike') ? colors.blue700 : colors.green700}
                strokeWidth={5}
              />
              <Marker coordinate={previewRoute[0]} title="Start" />
              <Marker coordinate={previewRoute[previewRoute.length - 1]} title="End" />
            </MapView>
            <View style={styles.mapBadge}>
              <Text style={styles.mapBadgeText}>
                {hasRoute ? (captureMethod === 'gps' ? 'Live GPS route' : 'Manual draft') : 'Demo preview'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Shortcut basics</Text>
          <TextInput
            onChangeText={setShortcutName}
            placeholder="Shortcut name, e.g. Shantinagar Galli Link"
            placeholderTextColor={colors.muted}
            style={styles.input}
            value={shortcutName}
          />
          <TextInput
            onChangeText={setAreaName}
            placeholder="Area name, e.g. Koteshwor to New Baneshwor"
            placeholderTextColor={colors.muted}
            style={styles.input}
            value={areaName}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Supported travel modes</Text>
          <TravelModeSelector selectedModes={supportedModes} onToggle={handleToggleMode} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Condition</Text>
          <OptionWrap options={conditions} selected={condition} onSelect={setCondition} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Width and safety</Text>
          <Text style={styles.fieldLabel}>Width</Text>
          <OptionWrap options={widths} selected={width} onSelect={setWidth} />
          <Text style={styles.fieldLabel}>Safety</Text>
          <OptionWrap options={[...safetyLevels]} selected={safety} onSelect={setSafety} />
          <Text style={styles.fieldLabel}>Lighting</Text>
          <OptionWrap options={lightingOptions} selected={lighting} onSelect={setLighting} />
          <Text style={styles.fieldLabel}>Best time to use</Text>
          <OptionWrap options={bestTimes} selected={bestTime} onSelect={setBestTime} />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Landmark instruction</Text>
          <TextInput
            multiline
            onChangeText={setInstruction}
            placeholder="Example: Turn left from Mama ko Kirana Pasal, then cross the small bridge."
            placeholderTextColor={colors.muted}
            style={styles.instructionInput}
            textAlignVertical="top"
            value={instruction}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>User notes</Text>
          <TextInput
            multiline
            onChangeText={setNotes}
            placeholder="Example: Bike can pass slowly. Avoid after heavy rain."
            placeholderTextColor={colors.muted}
            style={styles.notesInput}
            textAlignVertical="top"
            value={notes}
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Photo proof</Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity accessibilityRole="button" onPress={handlePickPhoto} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Choose Photos</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" onPress={handleTakePhoto} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>Camera</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity accessibilityRole="button" onPress={handlePickPhoto} style={styles.photoPlaceholder}>
            <Text style={styles.photoTitle}>Add route photos</Text>
            <Text style={styles.photoSubtitle}>At least one photo is required for pilot submissions.</Text>
          </TouchableOpacity>
          {photoUris.length > 0 ? (
            <View style={styles.photoGrid}>
              {photoUris.map((uri) => (
                <TouchableOpacity accessibilityRole="button" key={uri} onPress={() => handleRemovePhoto(uri)} style={styles.photoThumbWrap}>
                  <Image source={{ uri }} style={styles.photoThumb} />
                  <Text style={styles.removePhotoText}>Remove</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}
        </View>

        <TouchableOpacity
          accessibilityRole="checkbox"
          accessibilityState={{ checked: isPublicRoute }}
          onPress={() => setIsPublicRoute((value) => !value)}
          style={styles.checkboxRow}
        >
          <View style={[styles.checkbox, isPublicRoute && styles.checkboxChecked]}>
            <Text style={styles.checkboxMark}>{isPublicRoute ? 'OK' : ''}</Text>
          </View>
          <Text style={styles.checkboxText}>
            I confirm this route is publicly accessible and does not require entering private property.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          accessibilityRole="button"
          onPress={handleSubmit}
          style={[styles.submitButton, !canSubmit && styles.submitButtonDisabled]}
        >
          <Text style={styles.submitText}>Submit Shortcut for Review</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function OptionWrap<T extends string>({
  options,
  selected,
  onSelect,
}: {
  options: T[];
  selected: T;
  onSelect: (value: T) => void;
}) {
  return (
    <View style={styles.selectorWrap}>
      {options.map((item) => {
        const active = item === selected;
        return (
          <TouchableOpacity
            accessibilityRole="button"
            key={item}
            onPress={() => onSelect(item)}
            style={[styles.optionChip, active && styles.optionChipActive]}
          >
            <Text style={[styles.optionText, active && styles.optionTextActive]}>{item}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function TravelModeSelector({
  selectedModes,
  onToggle,
}: {
  selectedModes: TravelMode[];
  onToggle: (mode: TravelMode) => void;
}) {
  const options: Array<{ label: string; value: TravelMode }> = [
    { label: 'Walk', value: 'walk' },
    { label: 'Bike/Scooter', value: 'bike' },
    { label: 'Car', value: 'car' },
  ];

  return (
    <View style={styles.selectorWrap}>
      {options.map((option) => {
        const active = selectedModes.includes(option.value);
        return (
          <TouchableOpacity
            accessibilityRole="checkbox"
            accessibilityState={{ checked: active }}
            key={option.value}
            onPress={() => onToggle(option.value)}
            style={[styles.optionChip, active && styles.optionChipActive]}
          >
            <Text style={[styles.optionText, active && styles.optionTextActive]}>{option.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function getPreviewRegion(route: Coordinate[]): Region {
  if (route.length === 0) {
    return defaultRegion;
  }

  const latitudes = route.map((point) => point.latitude);
  const longitudes = route.map((point) => point.longitude);
  const minLat = Math.min(...latitudes);
  const maxLat = Math.max(...latitudes);
  const minLng = Math.min(...longitudes);
  const maxLng = Math.max(...longitudes);

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max(maxLat - minLat, 0.012) * 1.8,
    longitudeDelta: Math.max(maxLng - minLng, 0.012) * 1.8,
  };
}

function formatAccuracy(accuracy: number | null) {
  if (accuracy === null) {
    return 'Waiting';
  }

  return `${Math.round(accuracy)} m`;
}

function buildSafetyWarning(width: string, lighting: string, bestTime: string, notes: string) {
  const details = [width, lighting, bestTime, notes.trim()].filter(Boolean);
  return details.join('. ');
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    gap: 14,
    padding: 16,
    paddingBottom: 32,
  },
  hero: {
    gap: 5,
    paddingVertical: 4,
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
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.green700,
    borderRadius: 8,
    flex: 1,
    paddingVertical: 13,
  },
  stopButton: {
    backgroundColor: colors.red700,
  },
  primaryButtonText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '900',
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 13,
  },
  disabledButton: {
    opacity: 0.45,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  statusText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 19,
  },
  metricRow: {
    flexDirection: 'row',
    gap: 8,
  },
  metricCard: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    padding: 10,
  },
  metricValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
    textTransform: 'capitalize',
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 3,
  },
  mapPreview: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    height: 190,
    overflow: 'hidden',
  },
  mapBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 6,
    left: 10,
    paddingHorizontal: 9,
    paddingVertical: 6,
    position: 'absolute',
    top: 10,
  },
  mapBadgeText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '900',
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
  selectorWrap: {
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
  fieldLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: -4,
    marginTop: 2,
  },
  instructionInput: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    minHeight: 110,
    padding: 12,
  },
  notesInput: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    minHeight: 86,
    padding: 12,
  },
  photoPlaceholder: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderStyle: 'dashed',
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 120,
    padding: 16,
  },
  photoTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  photoSubtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 5,
    textAlign: 'center',
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  photoThumbWrap: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
    width: 92,
  },
  photoThumb: {
    height: 72,
    width: '100%',
  },
  removePhotoText: {
    color: colors.red700,
    fontSize: 11,
    fontWeight: '900',
    padding: 7,
    textAlign: 'center',
  },
  checkboxRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
  },
  checkbox: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 5,
    borderWidth: 1,
    height: 24,
    justifyContent: 'center',
    marginTop: 1,
    width: 24,
  },
  checkboxChecked: {
    backgroundColor: colors.green700,
    borderColor: colors.green700,
  },
  checkboxMark: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '900',
  },
  checkboxText: {
    color: colors.text,
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 19,
  },
  submitButton: {
    alignItems: 'center',
    backgroundColor: colors.text,
    borderRadius: 8,
    paddingVertical: 15,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '900',
  },
});
