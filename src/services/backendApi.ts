import { appConfig } from '../config/appConfig';
import type { Coordinate, SafetyLevel, Shortcut, TravelMode, VerificationStatus } from '../types/shortcut';

type BackendShortcut = {
  id: string;
  name: string;
  areaName: string;
  startLatitude: number;
  startLongitude: number;
  endLatitude: number;
  endLongitude: number;
  routePolyline: unknown;
  supportedModes: Array<'WALK' | 'BIKE' | 'CAR'>;
  roadCondition: string;
  widthCategory: string;
  safetyLevel: 'SAFE' | 'CAUTION' | 'UNSAFE';
  lightingCondition: string;
  trafficLevel: string;
  bestTimeToUse: string;
  landmarkInstruction: string;
  verificationStatus: 'UNVERIFIED' | 'COMMUNITY_VERIFIED' | 'ADMIN_VERIFIED' | 'NEEDS_RECENT_CHECK';
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'HIDDEN';
  workedCount: number;
  reportCount: number;
};

export async function fetchBackendShortcuts(): Promise<Shortcut[]> {
  const response = await fetch(`${appConfig.apiBaseUrl}/shortcuts`);

  if (!response.ok) {
    throw new Error(`Shortcuts API failed with ${response.status}`);
  }

  const shortcuts = (await response.json()) as BackendShortcut[];
  return shortcuts.map(mapBackendShortcut);
}

function mapBackendShortcut(shortcut: BackendShortcut): Shortcut {
  const route = normalizeRoute(shortcut.routePolyline);

  return {
    id: shortcut.id,
    name: shortcut.name,
    area: shortcut.areaName,
    start: {
      latitude: shortcut.startLatitude,
      longitude: shortcut.startLongitude,
    },
    end: {
      latitude: shortcut.endLatitude,
      longitude: shortcut.endLongitude,
    },
    route,
    supportedModes: shortcut.supportedModes.map(mapTravelMode),
    timeSaved: 'Backend route',
    condition: shortcut.roadCondition,
    roadWidth: shortcut.widthCategory,
    lightingCondition: shortcut.lightingCondition,
    bestTimeToUse: shortcut.bestTimeToUse,
    safetyLevel: mapSafetyLevel(shortcut.safetyLevel),
    safetyWarning: shortcut.trafficLevel,
    landmarkInstruction: shortcut.landmarkInstruction,
    verificationStatus: mapVerificationStatus(shortcut.verificationStatus),
    reviewStatus: shortcut.status === 'PENDING' ? 'Pending' : shortcut.status === 'HIDDEN' ? 'Hidden' : shortcut.status === 'REJECTED' ? 'Rejected' : 'Approved',
    workedForMeCount: shortcut.workedCount,
    reportCount: shortcut.reportCount,
  };
}

function normalizeRoute(value: unknown): Coordinate[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((point): point is Coordinate =>
      typeof point === 'object' &&
      point !== null &&
      typeof (point as Coordinate).latitude === 'number' &&
      typeof (point as Coordinate).longitude === 'number',
    )
    .map((point) => ({
      latitude: point.latitude,
      longitude: point.longitude,
    }));
}

function mapTravelMode(mode: BackendShortcut['supportedModes'][number]): TravelMode {
  if (mode === 'BIKE') {
    return 'bike';
  }

  if (mode === 'CAR') {
    return 'car';
  }

  return 'walk';
}

function mapSafetyLevel(level: BackendShortcut['safetyLevel']): SafetyLevel {
  if (level === 'SAFE') {
    return 'Safe';
  }

  if (level === 'UNSAFE') {
    return 'Unsafe';
  }

  return 'Caution';
}

function mapVerificationStatus(status: BackendShortcut['verificationStatus']): VerificationStatus {
  if (status === 'ADMIN_VERIFIED') {
    return 'Admin verified';
  }

  if (status === 'COMMUNITY_VERIFIED') {
    return 'Community verified';
  }

  if (status === 'NEEDS_RECENT_CHECK') {
    return 'Needs recent check';
  }

  return 'Unverified';
}
