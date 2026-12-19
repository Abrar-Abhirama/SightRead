import { beforeEach, describe, expect, it } from "vitest";

import {
  OCR_HISTORY_KEY,
  OCR_HISTORY_LIMIT,
  OCR_HISTORY_TEXT_LIMIT,
  addOcrHistory,
  clearOcrHistory,
  parseOcrHistory,
  readOcrHistory,
  removeOcrHistory,
} from "@/lib/ocr-history";
import type { OcrExtractResponse } from "@/types/ocr";

function result(text: string): OcrExtractResponse {
  return {
    text,
    confidence: 0.9,
    processing_ms: 12,
    engine: "tesseract",
    engine_version: "5.5.5",
    preprocessing: "none",
    image: { format: "PNG", width: 100, height: 100, bytes: 1000 },
  } as OcrExtractResponse;
}

describe("OCR history", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("stores the newest result first", () => {
    addOcrHistory(result("pertama"));
    addOcrHistory(result("kedua"));

    expect(readOcrHistory().map((entry) => entry.text)).toEqual(["kedua", "pertama"]);
  });

  it("keeps only the most recent entries", () => {
    for (let index = 0; index < OCR_HISTORY_LIMIT + 3; index += 1) {
      addOcrHistory(result(`teks ${index}`));
    }

    expect(readOcrHistory()).toHaveLength(OCR_HISTORY_LIMIT);
  });

  it("truncates very long text", () => {
    addOcrHistory(result("a".repeat(OCR_HISTORY_TEXT_LIMIT + 50)));

    expect(readOcrHistory()[0].text).toHaveLength(OCR_HISTORY_TEXT_LIMIT);
  });

  it("removes one entry and clears all entries", () => {
    addOcrHistory(result("satu"));
    addOcrHistory(result("dua"));
    const [newest] = readOcrHistory();

    removeOcrHistory(newest.id);
    expect(readOcrHistory().map((entry) => entry.text)).toEqual(["satu"]);

    clearOcrHistory();
    expect(readOcrHistory()).toEqual([]);
  });

  it("ignores corrupted stored history", () => {
    window.localStorage.setItem(`sightread.${OCR_HISTORY_KEY}`, "bukan json");
    expect(readOcrHistory()).toEqual([]);

    expect(parseOcrHistory('[{"id":"x"}]')).toEqual([]);
    expect(parseOcrHistory(null)).toEqual([]);
  });
});
