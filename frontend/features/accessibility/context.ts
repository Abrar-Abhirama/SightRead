import { createContext } from "react";

import type { AccessibilitySettings } from "@/types/accessibility";

export type AccessibilityContextValue = {
  settings: AccessibilitySettings;
  update: (patch: Partial<AccessibilitySettings>) => void;
  resetSettings: () => void;
  clearAllLocalData: () => boolean;
  saveFailed: boolean;
};

export const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);
