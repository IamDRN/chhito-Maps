import AsyncStorage from '@react-native-async-storage/async-storage';

import type { PilotFeedback, PilotFeedbackInput, Shortcut, ShortcutInput } from '../types/shortcut';

const STORAGE_KEY = 'chhito-maps.local-state.v1';

export type LocalShortcutState = {
  userShortcuts: Shortcut[];
  savedShortcutIds: string[];
  workedForMeShortcutIds: string[];
  reportedShortcutIds: string[];
  pilotFeedback: PilotFeedback[];
};

const defaultState: LocalShortcutState = {
  userShortcuts: [],
  savedShortcutIds: [],
  workedForMeShortcutIds: [],
  reportedShortcutIds: [],
  pilotFeedback: [],
};

export async function loadLocalShortcutState(): Promise<LocalShortcutState> {
  const rawValue = await AsyncStorage.getItem(STORAGE_KEY);

  if (!rawValue) {
    return defaultState;
  }

  try {
    const parsed = JSON.parse(rawValue) as Partial<LocalShortcutState>;

    return {
      userShortcuts: Array.isArray(parsed.userShortcuts) ? parsed.userShortcuts : [],
      savedShortcutIds: Array.isArray(parsed.savedShortcutIds) ? parsed.savedShortcutIds : [],
      workedForMeShortcutIds: Array.isArray(parsed.workedForMeShortcutIds) ? parsed.workedForMeShortcutIds : [],
      reportedShortcutIds: Array.isArray(parsed.reportedShortcutIds) ? parsed.reportedShortcutIds : [],
      pilotFeedback: Array.isArray(parsed.pilotFeedback) ? parsed.pilotFeedback : [],
    };
  } catch {
    return defaultState;
  }
}

export function buildPilotFeedback(input: PilotFeedbackInput): PilotFeedback {
  return {
    ...input,
    id: `feedback-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
}

export function buildExportPayload(state: LocalShortcutState) {
  return {
    exportedAt: new Date().toISOString(),
    app: 'Chhito Maps',
    exportVersion: 1,
    counts: {
      userShortcuts: state.userShortcuts.length,
      savedShortcuts: state.savedShortcutIds.length,
      workedForMe: state.workedForMeShortcutIds.length,
      reportedShortcuts: state.reportedShortcutIds.length,
      pilotFeedback: state.pilotFeedback.length,
    },
    data: state,
  };
}

export async function saveLocalShortcutState(state: LocalShortcutState) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function buildLocalShortcut(input: ShortcutInput): Shortcut {
  const createdAt = new Date().toISOString();
  const route = input.route;
  const start = route[0];
  const end = route[route.length - 1];

  return {
    ...input,
    id: `local-${Date.now()}`,
    start,
    end,
    timeSaved: 'New local route',
    createdAt,
    verificationStatus: 'Unverified',
    reviewStatus: 'Pending',
    isHidden: false,
    isUserCreated: true,
    workedForMeCount: 0,
    reportCount: 0,
    reports: [],
  };
}
