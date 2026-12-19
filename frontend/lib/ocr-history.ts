import { readStored, writeStored } from "@/lib/storage";
import type { OcrExtractResponse } from "@/types/ocr";

export type OcrHistoryEntry = {
  id: string;
  created_at: string;
  text: string;
  engine: string;
  confidence: number | null;
};

export const OCR_HISTORY_KEY = "ocr.history";
export const OCR_HISTORY_LIMIT = 20;
export const OCR_HISTORY_TEXT_LIMIT = 20000;

function isEntry(value: unknown): value is OcrHistoryEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === "string" &&
    typeof entry.created_at === "string" &&
    typeof entry.text === "string" &&
    typeof entry.engine === "string" &&
    (entry.confidence === null || typeof entry.confidence === "number")
  );
}

function isEntryList(value: unknown): value is OcrHistoryEntry[] {
  return Array.isArray(value) && value.every(isEntry);
}

export function parseOcrHistory(raw: string | null): OcrHistoryEntry[] {
  if (raw === null) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return isEntryList(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function readOcrHistory(): OcrHistoryEntry[] {
  return readStored<OcrHistoryEntry[]>(OCR_HISTORY_KEY, [], isEntryList);
}

function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function addOcrHistory(result: OcrExtractResponse): boolean {
  const text = result.text.slice(0, OCR_HISTORY_TEXT_LIMIT);
  const entry: OcrHistoryEntry = {
    id: createId(),
    created_at: new Date().toISOString(),
    text,
    engine: result.engine,
    confidence: result.confidence,
  };
  return writeStored(OCR_HISTORY_KEY, [entry, ...readOcrHistory()].slice(0, OCR_HISTORY_LIMIT));
}

export function removeOcrHistory(id: string): boolean {
  return writeStored(
    OCR_HISTORY_KEY,
    readOcrHistory().filter((entry) => entry.id !== id),
  );
}

export function clearOcrHistory(): boolean {
  return writeStored(OCR_HISTORY_KEY, []);
}
