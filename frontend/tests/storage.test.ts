import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { readStored, writeStored } from "@/lib/storage";

const isNumber = (value: unknown): value is number => typeof value === "number";

describe("storage helpers", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("round-trips a value under the app namespace", () => {
    expect(writeStored("speech.rate", 1.5)).toBe(true);

    expect(window.localStorage.getItem("sightread.speech.rate")).toBe("1.5");
    expect(readStored("speech.rate", 1, isNumber)).toBe(1.5);
  });

  it("returns the fallback when nothing is stored", () => {
    expect(readStored("missing", 7, isNumber)).toBe(7);
  });

  it("returns the fallback for corrupt or invalid data", () => {
    window.localStorage.setItem("sightread.speech.rate", "{not json");
    expect(readStored("speech.rate", 1, isNumber)).toBe(1);

    window.localStorage.setItem("sightread.speech.rate", JSON.stringify("text"));
    expect(readStored("speech.rate", 1, isNumber)).toBe(1);
  });

  it("reports failure when storage refuses the write", () => {
    vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });

    expect(writeStored("speech.rate", 2)).toBe(false);
  });
});
