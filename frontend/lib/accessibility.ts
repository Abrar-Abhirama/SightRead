import { readRawStored, writeStored } from "@/lib/storage";
import {
  ACCESSIBILITY_SCHEMA_VERSION,
  CONTRAST_LEVELS,
  DEFAULT_ACCESSIBILITY_SETTINGS,
  FONT_FAMILIES,
  FONT_SIZES,
  LETTER_SPACINGS,
  LINE_SPACINGS,
  THEMES,
  type AccessibilitySettings,
} from "@/types/accessibility";

export const ACCESSIBILITY_KEY = "accessibility";

function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

export function parseAccessibilitySettings(raw: string | null): AccessibilitySettings {
  if (raw === null) return { ...DEFAULT_ACCESSIBILITY_SETTINGS };
  try {
    const envelope: unknown = JSON.parse(raw);
    if (typeof envelope !== "object" || envelope === null) {
      return { ...DEFAULT_ACCESSIBILITY_SETTINGS };
    }
    const { version, data } = envelope as { version?: unknown; data?: unknown };
    if (version !== ACCESSIBILITY_SCHEMA_VERSION || typeof data !== "object" || data === null) {
      return { ...DEFAULT_ACCESSIBILITY_SETTINGS };
    }
    const values = data as Record<string, unknown>;
    const defaults = DEFAULT_ACCESSIBILITY_SETTINGS;
    return {
      fontSize: pick(values.fontSize, FONT_SIZES, defaults.fontSize),
      fontFamily: pick(values.fontFamily, FONT_FAMILIES, defaults.fontFamily),
      contrast: pick(values.contrast, CONTRAST_LEVELS, defaults.contrast),
      theme: pick(values.theme, THEMES, defaults.theme),
      lineSpacing: pick(values.lineSpacing, LINE_SPACINGS, defaults.lineSpacing),
      letterSpacing: pick(values.letterSpacing, LETTER_SPACINGS, defaults.letterSpacing),
      readingRuler:
        typeof values.readingRuler === "boolean" ? values.readingRuler : defaults.readingRuler,
    };
  } catch {
    return { ...DEFAULT_ACCESSIBILITY_SETTINGS };
  }
}

export function readAccessibilitySettings(): AccessibilitySettings {
  return parseAccessibilitySettings(readRawStored(ACCESSIBILITY_KEY));
}

export function saveAccessibilitySettings(settings: AccessibilitySettings): boolean {
  return writeStored(ACCESSIBILITY_KEY, {
    version: ACCESSIBILITY_SCHEMA_VERSION,
    data: settings,
  });
}

export function updateAccessibilitySettings(patch: Partial<AccessibilitySettings>): boolean {
  return saveAccessibilitySettings({ ...readAccessibilitySettings(), ...patch });
}

export function applyAccessibilityToElement(
  settings: AccessibilitySettings,
  element: HTMLElement,
): void {
  element.dataset.fontSize = settings.fontSize;
  element.dataset.fontFamily = settings.fontFamily;
  element.dataset.contrast = settings.contrast;
  element.dataset.theme = settings.theme;
  element.dataset.lineSpacing = settings.lineSpacing;
  element.dataset.letterSpacing = settings.letterSpacing;
}
