"use client";

import { useContext } from "react";

import {
  AccessibilityContext,
  type AccessibilityContextValue,
} from "@/features/accessibility/context";

export function useAccessibility(): AccessibilityContextValue {
  const context = useContext(AccessibilityContext);
  if (context === null) {
    throw new Error("useAccessibility harus dipakai di dalam AccessibilityProvider.");
  }
  return context;
}
