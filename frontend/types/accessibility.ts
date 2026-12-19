export const ACCESSIBILITY_SCHEMA_VERSION = 1;

export const FONT_SIZES = ["normal", "large", "xlarge"] as const;
export const FONT_FAMILIES = ["sans", "serif", "verdana"] as const;
export const CONTRAST_LEVELS = ["standard", "high"] as const;
export const THEMES = ["system", "light", "dark"] as const;
export const LINE_SPACINGS = ["normal", "relaxed", "loose"] as const;
export const LETTER_SPACINGS = ["normal", "wide"] as const;

export type FontSize = (typeof FONT_SIZES)[number];
export type FontFamily = (typeof FONT_FAMILIES)[number];
export type ContrastLevel = (typeof CONTRAST_LEVELS)[number];
export type ThemeMode = (typeof THEMES)[number];
export type LineSpacing = (typeof LINE_SPACINGS)[number];
export type LetterSpacing = (typeof LETTER_SPACINGS)[number];

export type AccessibilitySettings = {
  fontSize: FontSize;
  fontFamily: FontFamily;
  contrast: ContrastLevel;
  theme: ThemeMode;
  lineSpacing: LineSpacing;
  letterSpacing: LetterSpacing;
  readingRuler: boolean;
};

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  fontSize: "normal",
  fontFamily: "sans",
  contrast: "standard",
  theme: "system",
  lineSpacing: "normal",
  letterSpacing: "normal",
  readingRuler: false,
};
