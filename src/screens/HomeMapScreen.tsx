import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, BackHandler, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE, type MapPressEvent, type Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { ModeChips } from '../components/ModeChips';
import { ShortcutBottomSheet, type ShortcutSheetState } from '../components/ShortcutBottomSheet';
import { useLocalShortcuts } from '../context/LocalShortcutContext';
import type { RootStackParamList } from '../navigation/types';
import { getPlaceDetails, hasGooglePlacesKey, searchPlaces, type PlacePrediction } from '../services/googlePlaces';
import { colors } from '../theme/colors';
import type { Coordinate, ReportReason, Shortcut, TravelMode } from '../types/shortcut';

type SearchField = 'from' | 'to';
type LocationSource = 'current_location' | 'manual_search' | 'map_tap';
type RouteStatus = 'idle' | 'searching' | 'ready' | 'navigating';
type RouteLocation = {
  label: string;
  latitude?: number;
  longitude?: number;
  source: LocationSource;
};
type NavigationPreview = {
  title: string;
  route: Coordinate[];
  instructions: string[];
  mode: TravelMode;
};

const knownKathmanduPlaces: Record<string, Coordinate> = {
  sanepa: { latitude: 27.68443, longitude: 85.30745 },
  baneshwor: { latitude: 27.69095, longitude: 85.34205 },
  'new baneshwor': { latitude: 27.69095, longitude: 85.34205 },
  pulchowk: { latitude: 27.67832, longitude: 85.31682 },
  kupondole: { latitude: 27.68791, longitude: 85.31662 },
  thapathali: { latitude: 27.69078, longitude: 85.3191 },
  maitighar: { latitude: 27.6934, longitude: 85.32074 },
  sankhamul: { latitude: 27.68295, longitude: 85.3344 },
  minbhawan: { latitude: 27.6888, longitude: 85.3488 },
};

const sanepaBaneshworShortcutIds = [
  'sanepa-inner-galli-link',
  'pulchowk-back-road-cut',
  'kupondole-riverside-shortcut',
  'tripureshwor-bridge-side-route',
  'maitighar-service-lane-cut',
  'thapathali-inner-road-link',
  'babarmahal-back-galli',
  'new-baneshwor-back-road',
  'sanepa-shantinagar-galli-connector',
  'sankhamul-corridor-shortcut',
  'un-park-riverside-route',
  'minbhawan-inner-galli',
];

const kathmanduRegion: Region = {
  latitude: 27.695,
  longitude: 85.329,
  latitudeDelta: 0.075,
  longitudeDelta: 0.075,
};

export function HomeMapScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const {
    shortcuts,
    isLoaded,
    isSaved,
    isWorkedForMe,
    isReported,
    toggleSavedShortcut,
    markWorkedForMe,
    reportShortcut,
    deleteShortcut,
  } = useLocalShortcuts();
  const mapRef = useRef<MapView | null>(null);
  const [selectedMode, setSelectedMode] = useState<TravelMode>('bike');
  const [selectedShortcut, setSelectedShortcut] = useState<Shortcut | null>(null);
  const [sheetState, setSheetState] = useState<ShortcutSheetState>('closed');
  const [region, setRegion] = useState<Region>(kathmanduRegion);
  const [currentCoordinate, setCurrentCoordinate] = useState<Coordinate | null>(null);
  const [permissionMessage, setPermissionMessage] = useState('Checking location permission...');
  const [searchPanelOpen, setSearchPanelOpen] = useState(false);
  const [activeSearchField, setActiveSearchField] = useState<SearchField>('to');
  const [fromQuery, setFromQuery] = useState('');
  const [toQuery, setToQuery] = useState('');
  const [fromLocation, setFromLocation] = useState<RouteLocation | null>(null);
  const [toLocation, setToLocation] = useState<RouteLocation | null>(null);
  const [routeStatus, setRouteStatus] = useState<RouteStatus>('idle');
  const [pickMode, setPickMode] = useState<SearchField | null>(null);
  const [searchResults, setSearchResults] = useState<PlacePrediction[]>([]);
  const [searchStatus, setSearchStatus] = useState('');
  const [shortcutMatches, setShortcutMatches] = useState<Shortcut[]>([]);
  const [shortcutResultsState, setShortcutResultsState] = useState<ShortcutSheetState>('closed');
  const [navigationPreview, setNavigationPreview] = useState<NavigationPreview | null>(null);
  const [instructionIndex, setInstructionIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function requestLocation() {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (!isMounted) {
        return;
      }

      if (status !== 'granted') {
        setPermissionMessage('Location permission is off. Showing Kathmandu Valley demo shortcuts.');
        return;
      }

      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });

      if (!isMounted) {
        return;
      }

      const coordinate: Coordinate = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      const nextRegion: Region = {
        ...coordinate,
        latitudeDelta: 0.045,
        longitudeDelta: 0.045,
      };

      setCurrentCoordinate(coordinate);
      setPermissionMessage('Current location enabled.');
      setRegion(nextRegion);
      mapRef.current?.animateToRegion(nextRegion, 700);
    }

    requestLocation().catch(() => {
      if (isMounted) {
        setPermissionMessage('Could not read location. Showing Kathmandu Valley demo shortcuts.');
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const activeQuery = activeSearchField === 'from' ? fromQuery : toQuery;

  useEffect(() => {
    let isMounted = true;
    const timer = setTimeout(() => {
      if (activeQuery.trim().length < 3) {
        setSearchResults([]);
        setSearchStatus(hasGooglePlacesKey() ? '' : 'Google Places key missing. Manual entry and map tap still work.');
        return;
      }

      setSearchStatus('Searching places...');
      searchPlaces(activeQuery)
        .then((results) => {
          if (isMounted) {
            setSearchResults(results);
            setSearchStatus(results.length > 0 ? '' : 'No places found in Nepal. You can still tap the map.');
          }
        })
        .catch((error: Error) => {
          if (isMounted) {
            setSearchResults([]);
            setSearchStatus(error.message);
          }
        });
    }, 450);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [activeQuery]);

  const filteredShortcuts = useMemo(
    () => shortcuts.filter((shortcut) => shortcut.supportedModes.includes(selectedMode)),
    [selectedMode, shortcuts],
  );

  useEffect(() => {
    if (selectedShortcut && !filteredShortcuts.some((shortcut) => shortcut.id === selectedShortcut.id)) {
      closeShortcutPanel();
    }
  }, [filteredShortcuts, selectedShortcut?.id]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (navigationPreview) {
        endNavigationPreview();
        return true;
      }

      if (shortcutResultsState === 'expanded') {
        setShortcutResultsState('minimized');
        return true;
      }

      if (shortcutResultsState === 'minimized') {
        setShortcutResultsState('closed');
        return true;
      }

      if (sheetState === 'expanded') {
        setSheetState('minimized');
        return true;
      }

      if (sheetState === 'minimized') {
        closeShortcutPanel();
        return true;
      }

      if (pickMode) {
        setPickMode(null);
        return true;
      }

      if (searchPanelOpen) {
        setSearchPanelOpen(false);
        setSearchResults([]);
        return true;
      }

      return false;
    });

    return () => subscription.remove();
  }, [navigationPreview, pickMode, searchPanelOpen, sheetState, shortcutResultsState]);

  const hydratedSelectedShortcut = useMemo(() => {
    if (!selectedShortcut) {
      return null;
    }

    return shortcuts.find((shortcut) => shortcut.id === selectedShortcut.id) ?? null;
  }, [selectedShortcut, shortcuts]);
  const fromCoordinate = coordinateFromLocation(fromLocation);
  const toCoordinate = coordinateFromLocation(toLocation);
  const routePreview = fromCoordinate && toCoordinate ? [fromCoordinate, toCoordinate] : null;

  async function handleToggleSaved(shortcut: Shortcut) {
    const isNowSaved = await toggleSavedShortcut(shortcut.id);
    Alert.alert(isNowSaved ? 'Shortcut saved' : 'Shortcut removed', `${shortcut.name} ${isNowSaved ? 'was saved locally.' : 'was removed from saved shortcuts.'}`);
  }

  async function handleWorkedForMe(shortcut: Shortcut) {
    const didMark = await markWorkedForMe(shortcut.id);
    Alert.alert(didMark ? 'Thanks for verifying' : 'Already marked', didMark ? 'Your confirmation was saved locally.' : 'You already marked this shortcut as worked for you.');
  }

  async function handleReport(shortcut: Shortcut, reason: Exclude<ReportReason, 'worked_for_me'>) {
    const didReport = await reportShortcut(shortcut.id, reason);
    Alert.alert(
      didReport ? 'Report saved' : 'Already reported',
      didReport ? 'This shortcut report was saved locally for admin review.' : 'You already submitted this report reason.',
    );
  }

  function handleDelete(shortcut: Shortcut) {
    Alert.alert('Delete shortcut?', `Remove ${shortcut.name} from local storage?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteShortcut(shortcut.id);
          closeShortcutPanel();
        },
      },
    ]);
  }

  function handleSelectShortcut(shortcut: Shortcut) {
    setSelectedShortcut(shortcut);
    setSheetState('minimized');
    setNavigationPreview(null);
  }

  function closeShortcutPanel() {
    setSelectedShortcut(null);
    setSheetState('closed');
  }

  function handleMapPress(event: MapPressEvent) {
    const coordinate = event.nativeEvent.coordinate;

    if (sheetState === 'expanded') {
      setSheetState('minimized');
      return;
    }

    if (sheetState === 'minimized') {
      closeShortcutPanel();
      return;
    }

    if (pickMode) {
      setRouteLocation(pickMode, {
        label: `${pickMode === 'from' ? 'From' : 'To'} pinned on map`,
        latitude: coordinate.latitude,
        longitude: coordinate.longitude,
        source: 'map_tap',
      });
      setPickMode(null);
      setSearchStatus(`${pickMode === 'from' ? 'From' : 'To'} point selected from map.`);
      return;
    }

    Alert.alert('Use tapped map point', 'What do you want to do with this location?', [
      {
        text: 'Set as From',
        onPress: () => setRouteLocation('from', {
          label: 'Pinned start point',
          latitude: coordinate.latitude,
          longitude: coordinate.longitude,
          source: 'map_tap',
        }),
      },
      {
        text: 'Set as To',
        onPress: () => setRouteLocation('to', {
          label: 'Pinned destination',
          latitude: coordinate.latitude,
          longitude: coordinate.longitude,
          source: 'map_tap',
        }),
      },
      { text: 'Start navigation here', onPress: () => startNavigationToCoordinate(coordinate, 'Pinned destination') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  function setRouteLocation(field: SearchField, point: RouteLocation) {
    if (field === 'from') {
      setFromLocation(point);
      setFromQuery(point.label);
    } else {
      setToLocation(point);
      setToQuery(point.label);

      if (!coordinateFromLocation(fromLocation) && currentCoordinate) {
        setFromLocation({
          label: 'Current Location',
          latitude: currentCoordinate.latitude,
          longitude: currentCoordinate.longitude,
          source: 'current_location',
        });
        setFromQuery('Current Location');
      }
    }

    setRouteStatus(field === 'to' ? 'ready' : routeStatus);
    setSearchResults([]);
    setShortcutResultsState('closed');
  }

  async function handleSelectPlace(prediction: PlacePrediction) {
    try {
      setSearchStatus('Loading place...');
      const details = await getPlaceDetails(prediction.id);

      if (!details) {
        setSearchStatus('Google Places API key is missing. Use manual entry or tap map.');
        return;
      }

      setRouteLocation(activeSearchField, {
        label: details.name,
        latitude: details.coordinate.latitude,
        longitude: details.coordinate.longitude,
        source: 'manual_search',
      });
      setSearchStatus(details.address || `${activeSearchField === 'from' ? 'From' : 'To'} selected.`);
      mapRef.current?.animateToRegion({ ...details.coordinate, latitudeDelta: 0.025, longitudeDelta: 0.025 }, 700);
    } catch (error) {
      setSearchStatus(error instanceof Error ? error.message : 'Could not load selected place.');
    }
  }

  async function handleUseCurrentLocation() {
    let coordinate = currentCoordinate;

    if (!coordinate) {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert('Location permission needed', 'Enable location to use current location as From.');
        return;
      }

      const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      coordinate = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      setCurrentCoordinate(coordinate);
    }

    const label = await reverseGeocodeLabel(coordinate);
    setRouteLocation('from', {
      label,
      latitude: coordinate.latitude,
      longitude: coordinate.longitude,
      source: 'current_location',
    });
    setSearchStatus('From set to current location.');
    mapRef.current?.animateToRegion({ ...coordinate, latitudeDelta: 0.025, longitudeDelta: 0.025 }, 700);
  }

  function handleManualCommit(field: SearchField) {
    const label = field === 'from' ? fromQuery.trim() : toQuery.trim();

    if (!label) {
      return;
    }

    const knownCoordinate = resolveKnownPlace(label);
    setRouteLocation(field, {
      label,
      latitude: knownCoordinate?.latitude,
      longitude: knownCoordinate?.longitude,
      source: 'manual_search',
    });
    setSearchStatus(
      knownCoordinate
        ? `${field === 'from' ? 'From' : 'To'} selected.`
        : `${field === 'from' ? 'From' : 'To'} saved as manual text. Tap map to add exact pin.`,
    );
  }

  function clearRoute() {
    setFromLocation(null);
    setToLocation(null);
    setFromQuery('');
    setToQuery('');
    setSearchResults([]);
    setPickMode(null);
    setShortcutMatches([]);
    setShortcutResultsState('closed');
    setRouteStatus('idle');
    endNavigationPreview();
  }

  function handleStartRoutePreview() {
    setRouteStatus('searching');
    const fromCoordinateNow = coordinateFromLocation(fromLocation);
    const toCoordinateNow = coordinateFromLocation(toLocation);

    if (!toLocation || !toCoordinateNow) {
      setRouteStatus('idle');
      Alert.alert('Please select destination.', 'Please select destination.');
      return;
    }

    if (!fromLocation || !fromCoordinateNow) {
      if (!currentCoordinate) {
        setRouteStatus('idle');
        Alert.alert('Choose start point', 'Use Current Location or tap the map to set From.');
        return;
      }

      const currentLocation: RouteLocation = {
        label: 'Current Location',
        latitude: currentCoordinate.latitude,
        longitude: currentCoordinate.longitude,
        source: 'current_location',
      };
      setRouteLocation('from', currentLocation);
      startJourneyDiscovery(currentLocation, toLocation);
      return;
    }

    startJourneyDiscovery(fromLocation, toLocation);
  }

  function startJourneyDiscovery(from: RouteLocation, to: RouteLocation) {
    const fromCoordinateNow = coordinateFromLocation(from);
    const toCoordinateNow = coordinateFromLocation(to);

    if (!fromCoordinateNow || !toCoordinateNow) {
      setRouteStatus('idle');
      Alert.alert('Missing map pin', 'Both From and To need map coordinates. Use search result selection or tap map.');
      return;
    }

    const matches = findShortcutMatches(shortcuts, from, to, selectedMode);
    setShortcutMatches(matches);
    setShortcutResultsState('expanded');
    setRouteStatus('ready');
    centerCoordinates([fromCoordinateNow, toCoordinateNow], 300);
  }

  function startNavigationToCoordinate(coordinate: Coordinate, label: string) {
    const from = coordinateFromLocation(fromLocation)
      ? fromLocation
      : currentCoordinate
        ? {
            label: 'Current Location',
            latitude: currentCoordinate.latitude,
            longitude: currentCoordinate.longitude,
            source: 'current_location' as const,
          }
        : null;

    if (!from || !coordinateFromLocation(from)) {
      Alert.alert('Current location unavailable', 'Set From manually or enable location before starting navigation.');
      return;
    }

    const to: RouteLocation = {
      label,
      latitude: coordinate.latitude,
      longitude: coordinate.longitude,
      source: 'map_tap',
    };
    setRouteLocation('to', to);
    startNavigationBetweenLocations(from, to);
  }

  function startNavigationBetweenLocations(from: RouteLocation, to: RouteLocation) {
    const fromCoordinateNow = coordinateFromLocation(from);
    const toCoordinateNow = coordinateFromLocation(to);

    if (!fromCoordinateNow || !toCoordinateNow) {
      Alert.alert('Missing map pin', 'Both From and To need map coordinates.');
      return;
    }

    startNavigationPreview({
      title: `${from.label} to ${to.label}`,
      route: [fromCoordinateNow, toCoordinateNow],
      mode: selectedMode,
      instructions: [
        `Start from ${from.label}.`,
        `Head toward ${to.label}.`,
        'Follow the highlighted preview route.',
        'Full turn-by-turn guidance will be added later.',
      ],
    });
  }

  function handleStartShortcutNavigation(shortcut: Shortcut) {
    closeShortcutPanel();
    startNavigationPreview({
      title: shortcut.name,
      route: shortcut.route,
      mode: shortcut.supportedModes[0] ?? selectedMode,
      instructions: buildShortcutInstructions(shortcut),
    });
  }

  function startNavigationPreview(preview: NavigationPreview) {
    setNavigationPreview(preview);
    setInstructionIndex(0);
    setShortcutResultsState('closed');
    setRouteStatus('navigating');
    centerCoordinates(preview.route, 260);
    Alert.alert(
      'Navigation preview started',
      'Basic navigation preview started. Full turn-by-turn navigation will be added in backend/maps phase.',
    );
  }

  function endNavigationPreview() {
    setNavigationPreview(null);
    setInstructionIndex(0);
    setRouteStatus(routePreview ? 'ready' : 'idle');
  }

  function centerCoordinates(route: Coordinate[], bottomPadding = 180) {
    if (route.length < 2) {
      return;
    }

    mapRef.current?.fitToCoordinates(route, {
      animated: true,
      edgePadding: { top: 150, right: 48, bottom: bottomPadding, left: 48 },
    });
  }

  const routePreviewDistance = routePreview ? estimateRouteDistanceKm(routePreview) : 0;

  return (
    <View style={styles.screen}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={region}
        onPress={handleMapPress}
        showsUserLocation
        showsMyLocationButton
        showsCompass
      >
        {filteredShortcuts.map((shortcut) => (
          <Polyline
            key={`${shortcut.id}-route`}
            coordinates={shortcut.route}
            strokeColor={routeColor(shortcut, selectedMode)}
            strokeWidth={hydratedSelectedShortcut?.id === shortcut.id ? 7 : 5}
            tappable
            lineDashPattern={routeDash(shortcut, selectedMode)}
            onPress={() => handleSelectShortcut(shortcut)}
          />
        ))}

        {filteredShortcuts.map((shortcut) => (
          <Marker
            key={`${shortcut.id}-marker`}
            coordinate={shortcut.route[Math.floor(shortcut.route.length / 2)]}
            title={shortcut.name}
            description={shortcut.landmarkInstruction}
            onPress={() => handleSelectShortcut(shortcut)}
          >
            <View style={[styles.marker, { backgroundColor: routeColor(shortcut, selectedMode) }]}>
              <Text style={styles.markerText}>{markerLabel(shortcut, selectedMode)}</Text>
            </View>
          </Marker>
        ))}

        {routePreview ? (
          <Polyline coordinates={routePreview} strokeColor={colors.blue700} strokeWidth={5} lineDashPattern={[8, 7]} />
        ) : null}

        {shortcutMatches.map((shortcut) => (
          <Polyline
            key={`${shortcut.id}-match-route`}
            coordinates={shortcut.route}
            strokeColor={colors.orange700}
            strokeWidth={6}
            tappable
            onPress={() => handleSelectShortcut(shortcut)}
          />
        ))}

        {navigationPreview ? (
          <Polyline coordinates={navigationPreview.route} strokeColor={colors.red700} strokeWidth={9} />
        ) : null}

        {fromCoordinate ? (
          <Marker coordinate={fromCoordinate} title={fromLocation?.label}>
            <View style={styles.fromMarker}>
              <Text style={styles.markerText}>F</Text>
            </View>
          </Marker>
        ) : null}

        {toCoordinate ? (
          <Marker coordinate={toCoordinate} title={toLocation?.label}>
            <View style={styles.toMarker}>
              <Text style={styles.markerText}>T</Text>
            </View>
          </Marker>
        ) : null}
      </MapView>

      <View style={styles.topOverlay} pointerEvents="box-none">
        {searchPanelOpen ? (
          <View style={styles.searchPanel}>
            <View style={styles.searchPanelHeader}>
              <Text style={styles.searchPanelTitle}>Search route</Text>
              <TouchableOpacity accessibilityRole="button" onPress={() => setSearchPanelOpen(false)} style={styles.smallIconButton}>
                <Text style={styles.smallIconText}>X</Text>
              </TouchableOpacity>
            </View>

            <SearchInputRow
              label="From"
              onClear={() => {
                setFromLocation(null);
                setFromQuery('');
                setShortcutResultsState('closed');
              }}
              onCommit={() => handleManualCommit('from')}
              onFocus={() => setActiveSearchField('from')}
              onPickMap={() => setPickMode('from')}
              placeholder="Use current location or search"
              value={fromQuery}
              isActive={activeSearchField === 'from'}
              onChangeText={(value) => {
                setFromQuery(value);
                setActiveSearchField('from');
              }}
            />
            <View style={styles.searchQuickActions}>
              <TouchableOpacity accessibilityRole="button" onPress={handleUseCurrentLocation} style={styles.quickButton}>
                <Text style={styles.quickButtonText}>Use Current Location</Text>
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" onPress={() => setPickMode('from')} style={styles.quickButton}>
                <Text style={styles.quickButtonText}>Pick From on Map</Text>
              </TouchableOpacity>
            </View>

            <SearchInputRow
              label="To"
              onClear={() => {
                setToLocation(null);
                setToQuery('');
                setShortcutResultsState('closed');
              }}
              onCommit={() => handleManualCommit('to')}
              onFocus={() => setActiveSearchField('to')}
              onPickMap={() => setPickMode('to')}
              placeholder="Search destination or tap map"
              value={toQuery}
              isActive={activeSearchField === 'to'}
              onChangeText={(value) => {
                setToQuery(value);
                setActiveSearchField('to');
              }}
            />

            {searchResults.length > 0 ? (
              <View style={styles.searchResults}>
                {searchResults.slice(0, 4).map((prediction) => (
                  <TouchableOpacity
                    accessibilityRole="button"
                    key={prediction.id}
                    onPress={() => handleSelectPlace(prediction)}
                    style={styles.searchResultItem}
                  >
                    <Text style={styles.searchResultTitle}>{prediction.mainText}</Text>
                    <Text style={styles.searchResultMeta}>{prediction.secondaryText}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}

            <View style={styles.routeActions}>
              <TouchableOpacity accessibilityRole="button" onPress={handleStartRoutePreview} style={styles.primaryRouteButton}>
                <Text style={styles.primaryRouteText}>Start Journey</Text>
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" onPress={clearRoute} style={styles.secondaryRouteButton}>
                <Text style={styles.secondaryRouteText}>Clear Route</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.permissionText}>
              {pickMode ? `Tap map to choose ${pickMode === 'from' ? 'From' : 'To'}.` : searchStatus || `${routePreview ? `${routePreviewDistance.toFixed(2)} km preview route.` : 'Search or tap map to choose locations.'}`}
            </Text>
            <Text style={styles.routeStatusText}>Status: {routeStatus}</Text>
          </View>
        ) : (
          <TouchableOpacity accessibilityRole="button" onPress={() => setSearchPanelOpen(true)} style={styles.compactSearchBar}>
            <Text style={styles.searchIcon}>Search</Text>
            <Text style={styles.compactSearchText}>
              {fromLocation || toLocation ? `${fromLocation?.label ?? 'Current Location'} to ${toLocation?.label ?? 'choose destination'}` : 'Search From and To'}
            </Text>
          </TouchableOpacity>
        )}

        <ModeChips selectedMode={selectedMode} onSelect={setSelectedMode} />

        <Text style={styles.permissionText}>{isLoaded ? permissionMessage : 'Loading saved shortcuts...'}</Text>
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        onPress={() => navigation.navigate('AddShortcut')}
        style={[styles.addShortcutButton, navigationPreview && styles.hiddenFloatingButton]}
      >
        <Text style={styles.addShortcutText}>Add Shortcut</Text>
      </TouchableOpacity>

      {navigationPreview ? (
        <NavigationPreviewPanel
          instructionIndex={instructionIndex}
          instructions={navigationPreview.instructions}
          onCenter={() => centerCoordinates(navigationPreview.route, 260)}
          onEnd={endNavigationPreview}
          onNext={() => setInstructionIndex((value) => Math.min(value + 1, navigationPreview.instructions.length - 1))}
          onPrevious={() => setInstructionIndex((value) => Math.max(value - 1, 0))}
          preview={navigationPreview}
        />
      ) : null}

      {!navigationPreview ? (
        <ShortcutDiscoverySheet
          fromLabel={fromLocation?.label}
          matches={shortcutMatches}
          onAddShortcut={() => navigation.navigate('AddShortcut')}
          onClose={() => setShortcutResultsState('closed')}
          onContinue={() => {
            if (fromLocation && toLocation) {
              startNavigationBetweenLocations(fromLocation, toLocation);
            }
          }}
          onExpand={() => setShortcutResultsState('expanded')}
          onMinimize={() => setShortcutResultsState('minimized')}
          onUseShortcut={handleStartShortcutNavigation}
          onViewShortcut={handleSelectShortcut}
          sheetState={shortcutResultsState}
          toLabel={toLocation?.label}
        />
      ) : null}

      <ShortcutBottomSheet
        shortcut={navigationPreview ? null : hydratedSelectedShortcut}
        sheetState={sheetState}
        isSaved={hydratedSelectedShortcut ? isSaved(hydratedSelectedShortcut.id) : false}
        isWorkedForMe={hydratedSelectedShortcut ? isWorkedForMe(hydratedSelectedShortcut.id) : false}
        isReported={hydratedSelectedShortcut ? isReported(hydratedSelectedShortcut.id) : false}
        onClose={closeShortcutPanel}
        onDelete={handleDelete}
        onExpand={() => setSheetState('expanded')}
        onMinimize={() => setSheetState('minimized')}
        onReport={handleReport}
        onSave={handleToggleSaved}
        onStartNavigation={handleStartShortcutNavigation}
        onWorkedForMe={handleWorkedForMe}
      />
    </View>
  );
}

function SearchInputRow({
  isActive,
  label,
  onChangeText,
  onClear,
  onCommit,
  onFocus,
  onPickMap,
  placeholder,
  value,
}: {
  isActive: boolean;
  label: string;
  onChangeText: (value: string) => void;
  onClear: () => void;
  onCommit: () => void;
  onFocus: () => void;
  onPickMap: () => void;
  placeholder: string;
  value: string;
}) {
  return (
    <View style={[styles.searchInputRow, isActive && styles.searchInputRowActive]}>
      <Text style={styles.searchInputLabel}>{label}</Text>
      <TextInput
        onBlur={onCommit}
        onChangeText={onChangeText}
        onFocus={onFocus}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        style={styles.routeInput}
        value={value}
      />
      {value.length > 0 ? (
        <TouchableOpacity accessibilityRole="button" onPress={onClear} style={styles.clearFieldButton}>
          <Text style={styles.clearFieldText}>X</Text>
        </TouchableOpacity>
      ) : null}
      <TouchableOpacity accessibilityRole="button" onPress={onPickMap} style={styles.pickMapButton}>
        <Text style={styles.pickMapText}>Map</Text>
      </TouchableOpacity>
    </View>
  );
}

function ShortcutDiscoverySheet({
  fromLabel,
  matches,
  onAddShortcut,
  onClose,
  onContinue,
  onExpand,
  onMinimize,
  onUseShortcut,
  onViewShortcut,
  sheetState,
  toLabel,
}: {
  fromLabel?: string;
  matches: Shortcut[];
  onAddShortcut: () => void;
  onClose: () => void;
  onContinue: () => void;
  onExpand: () => void;
  onMinimize: () => void;
  onUseShortcut: (shortcut: Shortcut) => void;
  onViewShortcut: (shortcut: Shortcut) => void;
  sheetState: ShortcutSheetState;
  toLabel?: string;
}) {
  if (sheetState === 'closed') {
    return null;
  }

  const title =
    matches.length > 0
      ? `${matches.length} shortcuts available from ${fromLabel ?? 'your start'} to ${toLabel ?? 'your destination'}`
      : 'No verified shortcuts found on this route yet.';

  if (sheetState === 'minimized') {
    return (
      <View style={styles.discoveryMinimized}>
        <Text numberOfLines={1} style={styles.discoveryTitle}>{title}</Text>
        <View style={styles.compactActions}>
          <TouchableOpacity accessibilityRole="button" onPress={onExpand} style={styles.secondaryRouteButton}>
            <Text style={styles.secondaryRouteText}>View Shortcuts</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" onPress={onClose} style={styles.secondaryRouteButton}>
            <Text style={styles.secondaryRouteText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.discoverySheet}>
      <View style={styles.discoveryHeader}>
        <View style={styles.discoveryTitleBlock}>
          <Text style={styles.discoveryEyebrow}>Shortcut discovery</Text>
          <Text style={styles.discoveryTitle}>{title}</Text>
        </View>
        <View style={styles.discoveryHeaderButtons}>
          <TouchableOpacity accessibilityRole="button" onPress={onMinimize} style={styles.smallIconButton}>
            <Text style={styles.smallIconText}>_</Text>
          </TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" onPress={onClose} style={styles.smallIconButton}>
            <Text style={styles.smallIconText}>X</Text>
          </TouchableOpacity>
        </View>
      </View>

      {matches.length === 0 ? (
        <View style={styles.noShortcutBody}>
          <Text style={styles.noShortcutText}>No verified shortcuts found on this route yet.</Text>
          <View style={styles.routeActions}>
            <TouchableOpacity accessibilityRole="button" onPress={onAddShortcut} style={styles.primaryRouteButton}>
              <Text style={styles.primaryRouteText}>Add Shortcut</Text>
            </TouchableOpacity>
            <TouchableOpacity accessibilityRole="button" onPress={onContinue} style={styles.secondaryRouteButton}>
              <Text style={styles.secondaryRouteText}>Continue Preview</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <ScrollView style={styles.shortcutResultList} nestedScrollEnabled showsVerticalScrollIndicator>
          {matches.map((shortcut) => (
            <View key={shortcut.id} style={styles.shortcutResultCard}>
              <View style={styles.shortcutResultTop}>
                <View style={styles.shortcutResultTitleBlock}>
                  <Text style={styles.shortcutResultName}>{shortcut.name}</Text>
                  <Text style={styles.shortcutResultMeta}>
                    {shortcut.supportedModes.join(', ')} - {shortcut.timeSaved}
                  </Text>
                </View>
                <Text style={styles.statusBadge}>{shortcut.verificationStatus}</Text>
              </View>
              <Text style={styles.shortcutResultMeta}>{shortcut.condition}</Text>
              <Text style={styles.shortcutResultSafety}>{shortcut.safetyLevel}: {shortcut.safetyWarning}</Text>
              <View style={styles.routeActions}>
                <TouchableOpacity accessibilityRole="button" onPress={() => onViewShortcut(shortcut)} style={styles.secondaryRouteButton}>
                  <Text style={styles.secondaryRouteText}>View</Text>
                </TouchableOpacity>
                <TouchableOpacity accessibilityRole="button" onPress={() => onUseShortcut(shortcut)} style={styles.primaryRouteButton}>
                  <Text style={styles.primaryRouteText}>Use Shortcut</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

function NavigationPreviewPanel({
  instructionIndex,
  instructions,
  onCenter,
  onEnd,
  onNext,
  onPrevious,
  preview,
}: {
  instructionIndex: number;
  instructions: string[];
  onCenter: () => void;
  onEnd: () => void;
  onNext: () => void;
  onPrevious: () => void;
  preview: NavigationPreview;
}) {
  const distanceKm = estimateRouteDistanceKm(preview.route);
  const estimatedMinutes = estimateMinutes(distanceKm, preview.mode);

  return (
    <View style={styles.navigationPanel}>
      <View style={styles.navigationBanner}>
        <View style={styles.navigationTextBlock}>
          <Text style={styles.navigationEyebrow}>Navigation preview</Text>
          <Text style={styles.navigationTitle}>{preview.title}</Text>
          <Text style={styles.navigationMeta}>{distanceKm.toFixed(2)} km - about {estimatedMinutes} min</Text>
        </View>
        <TouchableOpacity accessibilityRole="button" onPress={onEnd} style={styles.endNavigationButton}>
          <Text style={styles.endNavigationText}>End</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.instructionCard}>
        <Text style={styles.instructionLabel}>Next instruction</Text>
        <Text style={styles.instructionText}>{instructions[instructionIndex]}</Text>
        <Text style={styles.instructionCounter}>{instructionIndex + 1} of {instructions.length}</Text>
      </View>

      <View style={styles.navigationActions}>
        <TouchableOpacity accessibilityRole="button" onPress={onPrevious} style={styles.navigationActionButton}>
          <Text style={styles.navigationActionText}>Previous</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={onCenter} style={styles.navigationActionButton}>
          <Text style={styles.navigationActionText}>Center Route</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" onPress={onNext} style={styles.navigationActionButton}>
          <Text style={styles.navigationActionText}>Next</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.previewNote}>
        Basic navigation preview only. Full turn-by-turn navigation will be added in backend/maps phase.
      </Text>
    </View>
  );
}

async function reverseGeocodeLabel(coordinate: Coordinate) {
  try {
    const results = await Location.reverseGeocodeAsync(coordinate);
    const first = results[0];

    if (!first) {
      return 'Current Location';
    }

    return [first.name, first.street, first.district, first.city].filter(Boolean).join(', ') || 'Current Location';
  } catch {
    return 'Current Location';
  }
}

function routeColor(shortcut: Shortcut, selectedMode: TravelMode) {
  if (shortcut.isUserCreated && shortcut.reviewStatus === 'Pending') {
    return colors.yellow700;
  }

  if (shortcut.verificationStatus === 'Admin verified') {
    return colors.green900;
  }

  if (selectedMode === 'walk') {
    return colors.green700;
  }

  if (selectedMode === 'bike') {
    return colors.blue700;
  }

  if (shortcut.safetyLevel === 'Caution') {
    return colors.orange700;
  }

  return colors.red700;
}

function buildShortcutInstructions(shortcut: Shortcut) {
  const landmarkParts = shortcut.landmarkInstruction
    .split(/\.|,| then | and /i)
    .map((part) => part.trim())
    .filter(Boolean);
  const instructions = landmarkParts.length > 0 ? landmarkParts : [shortcut.landmarkInstruction];

  return [
    `Start from ${shortcut.area}.`,
    ...instructions,
    shortcut.safetyWarning,
    'Continue until the shortcut end point.',
  ].filter(Boolean);
}

function estimateRouteDistanceKm(route: Coordinate[]) {
  if (route.length < 2) {
    return 0;
  }

  let distance = 0;

  for (let index = 1; index < route.length; index += 1) {
    distance += distanceBetween(route[index - 1], route[index]);
  }

  return distance;
}

function distanceBetween(start: Coordinate, end: Coordinate) {
  const earthRadiusKm = 6371;
  const dLat = toRadians(end.latitude - start.latitude);
  const dLon = toRadians(end.longitude - start.longitude);
  const lat1 = toRadians(start.latitude);
  const lat2 = toRadians(end.latitude);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadiusKm * c;
}

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function estimateMinutes(distanceKm: number, mode: TravelMode) {
  const speedKmh = mode === 'walk' ? 4.5 : mode === 'bike' ? 18 : 14;
  return Math.max(1, Math.round((distanceKm / speedKmh) * 60));
}

function coordinateFromLocation(location: RouteLocation | null): Coordinate | null {
  if (typeof location?.latitude !== 'number' || typeof location.longitude !== 'number') {
    return null;
  }

  return {
    latitude: location.latitude,
    longitude: location.longitude,
  };
}

function resolveKnownPlace(label: string) {
  const normalizedLabel = label.trim().toLowerCase();
  const direct = knownKathmanduPlaces[normalizedLabel];

  if (direct) {
    return direct;
  }

  const matchingKey = Object.keys(knownKathmanduPlaces).find((key) => normalizedLabel.includes(key));
  return matchingKey ? knownKathmanduPlaces[matchingKey] : undefined;
}

function findShortcutMatches(shortcuts: Shortcut[], from: RouteLocation, to: RouteLocation, selectedMode: TravelMode) {
  const fromCoordinateNow = coordinateFromLocation(from);
  const toCoordinateNow = coordinateFromLocation(to);
  const routeWords = `${from.label} ${to.label}`.toLowerCase();

  if (routeWords.includes('sanepa') && routeWords.includes('baneshwor')) {
    return sanepaBaneshworShortcutIds
      .map((id) => shortcuts.find((shortcut) => shortcut.id === id))
      .filter((shortcut): shortcut is Shortcut => Boolean(shortcut))
      .filter((shortcut) => shortcut.supportedModes.includes(selectedMode));
  }

  return shortcuts
    .filter((shortcut) => shortcut.supportedModes.includes(selectedMode))
    .map((shortcut) => {
      let score = 0;
      const haystack = `${shortcut.name} ${shortcut.area} ${shortcut.landmarkInstruction}`.toLowerCase();

      routeWords
        .split(/\s+/)
        .filter((word) => word.length > 2)
        .forEach((word) => {
          if (haystack.includes(word)) {
            score += 4;
          }
        });

      if (fromCoordinateNow) {
        const startDistance = Math.min(
          distanceBetween(fromCoordinateNow, shortcut.start),
          ...shortcut.route.map((point) => distanceBetween(fromCoordinateNow, point)),
        );
        score += Math.max(0, 6 - startDistance * 3);
      }

      if (toCoordinateNow) {
        const endDistance = Math.min(
          distanceBetween(toCoordinateNow, shortcut.end),
          ...shortcut.route.map((point) => distanceBetween(toCoordinateNow, point)),
        );
        score += Math.max(0, 6 - endDistance * 3);
      }

      if (shortcut.verificationStatus === 'Admin verified') {
        score += 2;
      }

      if (shortcut.verificationStatus === 'Community verified') {
        score += 1;
      }

      return { shortcut, score };
    })
    .filter(({ score }) => score > 1)
    .sort((a, b) => b.score - a.score)
    .map(({ shortcut }) => shortcut)
    .slice(0, 12);
}

function routeDash(shortcut: Shortcut, selectedMode: TravelMode) {
  if (shortcut.reviewStatus === 'Pending' || selectedMode === 'walk' || shortcut.verificationStatus === 'Needs recent check') {
    return [10, 7];
  }

  return undefined;
}

function markerLabel(shortcut: Shortcut, selectedMode: TravelMode) {
  if (shortcut.verificationStatus === 'Admin verified') {
    return 'V';
  }

  if (shortcut.reviewStatus === 'Pending') {
    return '?';
  }

  if (selectedMode === 'walk') {
    return 'W';
  }

  if (selectedMode === 'bike') {
    return 'B';
  }

  return shortcut.supportedModes.includes('car') ? 'C' : '!';
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  map: {
    flex: 1,
  },
  topOverlay: {
    gap: 10,
    left: 14,
    position: 'absolute',
    right: 14,
    top: 54,
  },
  compactSearchBar: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    elevation: 4,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  compactSearchText: {
    color: colors.text,
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
  },
  searchPanel: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    elevation: 6,
    gap: 9,
    padding: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
  },
  searchPanelHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  searchPanelTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  smallIconButton: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 15,
    borderWidth: 1,
    height: 30,
    justifyContent: 'center',
    width: 30,
  },
  smallIconText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  searchInputRow: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 10,
  },
  searchInputRowActive: {
    borderColor: colors.green700,
  },
  searchInputLabel: {
    color: colors.green700,
    fontSize: 12,
    fontWeight: '900',
    width: 36,
  },
  routeInput: {
    color: colors.text,
    flex: 1,
    fontSize: 14,
    height: 42,
  },
  pickMapButton: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  pickMapText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '900',
  },
  clearFieldButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  clearFieldText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '900',
  },
  searchQuickActions: {
    flexDirection: 'row',
    gap: 8,
  },
  quickButton: {
    backgroundColor: colors.green50,
    borderColor: colors.green700,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 8,
    paddingVertical: 9,
  },
  quickButtonText: {
    color: colors.green900,
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
  },
  routeActions: {
    flexDirection: 'row',
    gap: 8,
  },
  primaryRouteButton: {
    alignItems: 'center',
    backgroundColor: colors.text,
    borderRadius: 8,
    flex: 1,
    paddingVertical: 11,
  },
  primaryRouteText: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: '900',
  },
  secondaryRouteButton: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 11,
  },
  secondaryRouteText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  searchResults: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
  },
  searchResultItem: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  searchResultTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  searchResultMeta: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 3,
  },
  searchIcon: {
    color: colors.green700,
    fontSize: 12,
    fontWeight: '900',
  },
  permissionText: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderRadius: 6,
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  routeStatusText: {
    color: colors.green700,
    fontSize: 12,
    fontWeight: '900',
  },
  marker: {
    alignItems: 'center',
    borderColor: colors.surface,
    borderRadius: 18,
    borderWidth: 3,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  fromMarker: {
    alignItems: 'center',
    backgroundColor: colors.green700,
    borderColor: colors.surface,
    borderRadius: 18,
    borderWidth: 3,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  toMarker: {
    alignItems: 'center',
    backgroundColor: colors.red700,
    borderColor: colors.surface,
    borderRadius: 18,
    borderWidth: 3,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  markerText: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: '900',
  },
  addShortcutButton: {
    alignItems: 'center',
    backgroundColor: colors.text,
    borderRadius: 8,
    bottom: 154,
    elevation: 5,
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    position: 'absolute',
    right: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
  },
  hiddenFloatingButton: {
    display: 'none',
  },
  addShortcutText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '900',
  },
  navigationPanel: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    bottom: 14,
    elevation: 16,
    gap: 10,
    left: 14,
    padding: 14,
    position: 'absolute',
    right: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
  },
  navigationBanner: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  navigationTextBlock: {
    flex: 1,
  },
  navigationEyebrow: {
    color: colors.red700,
    fontSize: 12,
    fontWeight: '900',
  },
  navigationTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
    marginTop: 2,
  },
  navigationMeta: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 3,
  },
  endNavigationButton: {
    alignItems: 'center',
    backgroundColor: colors.text,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  endNavigationText: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: '900',
  },
  instructionCard: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: 5,
    padding: 12,
  },
  instructionLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '900',
  },
  instructionText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 21,
  },
  instructionCounter: {
    color: colors.green700,
    fontSize: 12,
    fontWeight: '900',
  },
  navigationActions: {
    flexDirection: 'row',
    gap: 8,
  },
  navigationActionButton: {
    alignItems: 'center',
    backgroundColor: colors.green50,
    borderColor: colors.green700,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 10,
  },
  navigationActionText: {
    color: colors.green900,
    fontSize: 12,
    fontWeight: '900',
  },
  previewNote: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 18,
  },
  discoveryMinimized: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    bottom: 14,
    elevation: 14,
    gap: 9,
    left: 14,
    padding: 12,
    position: 'absolute',
    right: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
  },
  compactActions: {
    flexDirection: 'row',
    gap: 8,
  },
  discoverySheet: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1,
    bottom: 0,
    elevation: 18,
    gap: 12,
    left: 0,
    maxHeight: 390,
    padding: 14,
    position: 'absolute',
    right: 0,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
  },
  discoveryHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  discoveryTitleBlock: {
    flex: 1,
  },
  discoveryEyebrow: {
    color: colors.green700,
    fontSize: 12,
    fontWeight: '900',
  },
  discoveryTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
    lineHeight: 23,
  },
  discoveryHeaderButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  noShortcutBody: {
    gap: 12,
  },
  noShortcutText: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 20,
  },
  shortcutResultList: {
    maxHeight: 300,
  },
  shortcutResultCard: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
    marginBottom: 10,
    padding: 12,
  },
  shortcutResultTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  shortcutResultTitleBlock: {
    flex: 1,
  },
  shortcutResultName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  shortcutResultMeta: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 18,
    textTransform: 'capitalize',
  },
  shortcutResultSafety: {
    color: colors.yellow700,
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 18,
  },
  statusBadge: {
    backgroundColor: '#eef2f8',
    borderRadius: 6,
    color: '#2c4f88',
    fontSize: 11,
    fontWeight: '900',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
});
