import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { shortcutDemoData } from '../data/shortcuts';
import { appConfig } from '../config/appConfig';
import { fetchBackendShortcuts } from '../services/backendApi';
import {
  buildLocalShortcut,
  buildExportPayload,
  buildPilotFeedback,
  loadLocalShortcutState,
  saveLocalShortcutState,
  type LocalShortcutState,
} from '../storage/shortcutStore';
import type {
  PilotFeedback,
  PilotFeedbackInput,
  ReportReason,
  ReviewStatus,
  Shortcut,
  ShortcutInput,
  VerificationStatus,
} from '../types/shortcut';

type LocalShortcutContextValue = {
  shortcuts: Shortcut[];
  userShortcuts: Shortcut[];
  savedShortcutIds: string[];
  workedForMeShortcutIds: string[];
  reportedShortcutIds: string[];
  pilotFeedback: PilotFeedback[];
  isLoaded: boolean;
  createShortcut: (input: ShortcutInput) => Promise<Shortcut>;
  createPilotFeedback: (input: PilotFeedbackInput) => Promise<PilotFeedback>;
  deleteShortcut: (shortcutId: string) => Promise<void>;
  exportLocalData: () => string;
  toggleSavedShortcut: (shortcutId: string) => Promise<boolean>;
  markWorkedForMe: (shortcutId: string) => Promise<boolean>;
  reportShortcut: (shortcutId: string, reason: Exclude<ReportReason, 'worked_for_me'>) => Promise<boolean>;
  updateShortcutReview: (
    shortcutId: string,
    updates: { reviewStatus?: ReviewStatus; verificationStatus?: VerificationStatus; isHidden?: boolean },
  ) => Promise<void>;
  isSaved: (shortcutId: string) => boolean;
  isWorkedForMe: (shortcutId: string) => boolean;
  isReported: (shortcutId: string) => boolean;
};

const LocalShortcutContext = createContext<LocalShortcutContextValue | null>(null);

export function LocalShortcutProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LocalShortcutState>({
    userShortcuts: [],
    savedShortcutIds: [],
    workedForMeShortcutIds: [],
    reportedShortcutIds: [],
    pilotFeedback: [],
  });
  const [backendShortcuts, setBackendShortcuts] = useState<Shortcut[]>([]);
  const stateRef = useRef(state);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;

    loadLocalShortcutState()
      .then((nextState) => {
        if (isMounted) {
          stateRef.current = nextState;
          setState(nextState);
          setIsLoaded(true);
        }
      })
      .catch(() => {
        if (isMounted) {
          setIsLoaded(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (appConfig.useMockData) {
      setBackendShortcuts([]);
      return;
    }

    let isMounted = true;

    fetchBackendShortcuts()
      .then((shortcuts) => {
        if (isMounted) {
          setBackendShortcuts(shortcuts);
        }
      })
      .catch((error) => {
        console.warn('Could not load backend shortcuts. Falling back to local/demo data.', error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const persist = useCallback(async (updater: (current: LocalShortcutState) => LocalShortcutState) => {
    const nextState = updater(stateRef.current);
    stateRef.current = nextState;
    setState(nextState);
    await saveLocalShortcutState(nextState);
  }, []);

  const createShortcut = useCallback(
    async (input: ShortcutInput) => {
      const shortcut = buildLocalShortcut(input);

      await persist((current) => ({
        ...current,
        userShortcuts: [shortcut, ...current.userShortcuts],
      }));

      return shortcut;
    },
    [persist],
  );

  const deleteShortcut = useCallback(
    async (shortcutId: string) => {
      await persist((current) => ({
        userShortcuts: current.userShortcuts.filter((shortcut) => shortcut.id !== shortcutId),
        savedShortcutIds: current.savedShortcutIds.filter((id) => id !== shortcutId),
        workedForMeShortcutIds: current.workedForMeShortcutIds.filter((id) => id !== shortcutId),
        reportedShortcutIds: current.reportedShortcutIds.filter((id) => id !== shortcutId),
        pilotFeedback: current.pilotFeedback,
      }));
    },
    [persist],
  );

  const createPilotFeedback = useCallback(
    async (input: PilotFeedbackInput) => {
      const feedback = buildPilotFeedback(input);

      await persist((current) => ({
        ...current,
        pilotFeedback: [feedback, ...current.pilotFeedback],
      }));

      return feedback;
    },
    [persist],
  );

  const exportLocalData = useCallback(() => JSON.stringify(buildExportPayload(stateRef.current), null, 2), []);

  const toggleSavedShortcut = useCallback(
    async (shortcutId: string) => {
      let isNowSaved = false;

      await persist((current) => {
        const alreadySaved = current.savedShortcutIds.includes(shortcutId);
        isNowSaved = !alreadySaved;

        return {
          ...current,
          savedShortcutIds: alreadySaved
            ? current.savedShortcutIds.filter((id) => id !== shortcutId)
            : [shortcutId, ...current.savedShortcutIds],
        };
      });

      return isNowSaved;
    },
    [persist],
  );

  const markWorkedForMe = useCallback(
    async (shortcutId: string) => {
      let didMark = false;

      await persist((current) => {
        if (current.workedForMeShortcutIds.includes(shortcutId)) {
          return current;
        }

        didMark = true;

        return {
          ...current,
          workedForMeShortcutIds: [shortcutId, ...current.workedForMeShortcutIds],
        };
      });

      return didMark;
    },
    [persist],
  );

  const reportShortcut = useCallback(
    async (shortcutId: string, reason: Exclude<ReportReason, 'worked_for_me'>) => {
      let didReport = false;

      await persist((current) => {
        const alreadyReported = current.userShortcuts.some((shortcut) => shortcut.id === shortcutId && shortcut.reports?.includes(reason));

        if (alreadyReported) {
          return current;
        }

        didReport = true;

        return {
          ...current,
          reportedShortcutIds: current.reportedShortcutIds.includes(shortcutId)
            ? current.reportedShortcutIds
            : [shortcutId, ...current.reportedShortcutIds],
          userShortcuts: current.userShortcuts.map((shortcut) =>
            shortcut.id === shortcutId
              ? {
                  ...shortcut,
                  reportCount: (shortcut.reportCount ?? 0) + 1,
                  reports: [...(shortcut.reports ?? []), reason],
                }
              : shortcut,
          ),
        };
      });

      return didReport;
    },
    [persist],
  );

  const updateShortcutReview = useCallback(
    async (
      shortcutId: string,
      updates: { reviewStatus?: ReviewStatus; verificationStatus?: VerificationStatus; isHidden?: boolean },
    ) => {
      await persist((current) => ({
        ...current,
        userShortcuts: current.userShortcuts.map((shortcut) =>
          shortcut.id === shortcutId
            ? {
                ...shortcut,
                ...updates,
              }
            : shortcut,
        ),
      }));
    },
    [persist],
  );

  const value = useMemo<LocalShortcutContextValue>(() => {
    const workedCountById = new Set(state.workedForMeShortcutIds);
    const reportedCountById = new Set(state.reportedShortcutIds);
    const baseShortcuts = appConfig.useMockData || backendShortcuts.length === 0 ? shortcutDemoData : backendShortcuts;
    const shortcuts = [...state.userShortcuts, ...baseShortcuts]
      .filter((shortcut) => !shortcut.isHidden)
      .map((shortcut) => ({
        ...shortcut,
        reviewStatus: shortcut.reviewStatus ?? 'Approved',
        workedForMeCount: (shortcut.workedForMeCount ?? 0) + (workedCountById.has(shortcut.id) ? 1 : 0),
        reportCount: (shortcut.reportCount ?? 0) + (reportedCountById.has(shortcut.id) ? 1 : 0),
      }));

    return {
      shortcuts,
      userShortcuts: state.userShortcuts,
      savedShortcutIds: state.savedShortcutIds,
      workedForMeShortcutIds: state.workedForMeShortcutIds,
      reportedShortcutIds: state.reportedShortcutIds,
      pilotFeedback: state.pilotFeedback,
      isLoaded,
      createShortcut,
      createPilotFeedback,
      deleteShortcut,
      exportLocalData,
      toggleSavedShortcut,
      markWorkedForMe,
      reportShortcut,
      updateShortcutReview,
      isSaved: (shortcutId) => state.savedShortcutIds.includes(shortcutId),
      isWorkedForMe: (shortcutId) => state.workedForMeShortcutIds.includes(shortcutId),
      isReported: (shortcutId) => state.reportedShortcutIds.includes(shortcutId),
    };
  }, [
    createShortcut,
    createPilotFeedback,
    deleteShortcut,
    exportLocalData,
    isLoaded,
    markWorkedForMe,
    reportShortcut,
    state,
    toggleSavedShortcut,
    updateShortcutReview,
    backendShortcuts,
  ]);

  return <LocalShortcutContext.Provider value={value}>{children}</LocalShortcutContext.Provider>;
}

export function useLocalShortcuts() {
  const context = useContext(LocalShortcutContext);

  if (!context) {
    throw new Error('useLocalShortcuts must be used inside LocalShortcutProvider');
  }

  return context;
}
