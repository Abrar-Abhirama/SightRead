"use client";

import { useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";

import {
  AccessibilityContext,
  type AccessibilityContextValue,
} from "@/features/accessibility/context";
import { ReadingRuler } from "@/features/accessibility/ReadingRuler";
import {
  ACCESSIBILITY_KEY,
  applyAccessibilityToElement,
  parseAccessibilitySettings,
  saveAccessibilitySettings,
  updateAccessibilitySettings,
} from "@/lib/accessibility";
import { clearStoredNamespace, readRawStored, subscribeStored } from "@/lib/storage";
import { DEFAULT_ACCESSIBILITY_SETTINGS } from "@/types/accessibility";

let saveFailedFlag = false;
const saveFailedListeners = new Set<() => void>();

function setSaveFailed(value: boolean): void {
  saveFailedFlag = value;
  saveFailedListeners.forEach((listener) => listener());
}

function subscribeSaveFailed(listener: () => void): () => void {
  saveFailedListeners.add(listener);
  return () => {
    saveFailedListeners.delete(listener);
  };
}

function getSaveFailed(): boolean {
  return saveFailedFlag;
}

function getServerSettingsSnapshot(): string | null {
  return null;
}

function getSettingsSnapshot(): string | null {
  return readRawStored(ACCESSIBILITY_KEY);
}

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribeStored, getSettingsSnapshot, getServerSettingsSnapshot);
  const saveFailed = useSyncExternalStore(subscribeSaveFailed, getSaveFailed, () => false);
  const settings = useMemo(() => parseAccessibilitySettings(raw), [raw]);

  useEffect(() => {
    applyAccessibilityToElement(settings, document.documentElement);
  }, [settings]);

  const value = useMemo<AccessibilityContextValue>(
    () => ({
      settings,
      update: (patch) => setSaveFailed(!updateAccessibilitySettings(patch)),
      resetSettings: () =>
        setSaveFailed(!saveAccessibilitySettings({ ...DEFAULT_ACCESSIBILITY_SETTINGS })),
      clearAllLocalData: () => {
        const cleared = clearStoredNamespace();
        setSaveFailed(!cleared);
        return cleared;
      },
      saveFailed,
    }),
    [settings, saveFailed],
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
      {settings.readingRuler ? <ReadingRuler /> : null}
    </AccessibilityContext.Provider>
  );
}
