import { beforeEach, describe, expect, it } from "vitest";

import {
  ACCESSIBILITY_KEY,
  applyAccessibilityToElement,
  parseAccessibilitySettings,
  readAccessibilitySettings,
  saveAccessibilitySettings,
  updateAccessibilitySettings,
} from "@/lib/accessibility";
import { DEFAULT_ACCESSIBILITY_SETTINGS } from "@/types/accessibility";

describe("accessibility settings", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns defaults when nothing is stored", () => {
    expect(readAccessibilitySettings()).toEqual(DEFAULT_ACCESSIBILITY_SETTINGS);
  });

  it("stores settings inside a versioned envelope", () => {
    saveAccessibilitySettings({ ...DEFAULT_ACCESSIBILITY_SETTINGS, fontSize: "large" });

    const stored = JSON.parse(window.localStorage.getItem(`sightread.${ACCESSIBILITY_KEY}`) ?? "");
    expect(stored.version).toBe(1);
    expect(stored.data.fontSize).toBe("large");
  });

  it("merges partial updates into the stored settings", () => {
    updateAccessibilitySettings({ fontSize: "xlarge" });
    updateAccessibilitySettings({ contrast: "high" });

    expect(readAccessibilitySettings()).toEqual({
      ...DEFAULT_ACCESSIBILITY_SETTINGS,
      fontSize: "xlarge",
      contrast: "high",
    });
  });

  it("falls back to defaults for an unknown schema version", () => {
    const raw = JSON.stringify({ version: 99, data: { fontSize: "xlarge" } });

    expect(parseAccessibilitySettings(raw)).toEqual(DEFAULT_ACCESSIBILITY_SETTINGS);
  });

  it("keeps valid fields and replaces invalid ones individually", () => {
    const raw = JSON.stringify({
      version: 1,
      data: { fontSize: "huge", fontFamily: "serif", readingRuler: "yes", theme: "dark" },
    });

    expect(parseAccessibilitySettings(raw)).toEqual({
      ...DEFAULT_ACCESSIBILITY_SETTINGS,
      fontFamily: "serif",
      theme: "dark",
    });
  });

  it("returns defaults for corrupted JSON", () => {
    expect(parseAccessibilitySettings("{rusak")).toEqual(DEFAULT_ACCESSIBILITY_SETTINGS);
    expect(parseAccessibilitySettings("null")).toEqual(DEFAULT_ACCESSIBILITY_SETTINGS);
  });

  it("writes the settings as data attributes on the root element", () => {
    const root = document.createElement("html");
    applyAccessibilityToElement(
      { ...DEFAULT_ACCESSIBILITY_SETTINGS, fontFamily: "verdana", letterSpacing: "wide" },
      root,
    );

    expect(root.dataset.fontFamily).toBe("verdana");
    expect(root.dataset.letterSpacing).toBe("wide");
    expect(root.dataset.theme).toBe("system");
  });
});
