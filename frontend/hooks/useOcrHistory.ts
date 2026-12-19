"use client";

import { useMemo, useSyncExternalStore } from "react";

import { OCR_HISTORY_KEY, type OcrHistoryEntry, parseOcrHistory } from "@/lib/ocr-history";
import { readRawStored, subscribeStored } from "@/lib/storage";

export function useOcrHistory(): OcrHistoryEntry[] {
  const raw = useSyncExternalStore(
    subscribeStored,
    () => readRawStored(OCR_HISTORY_KEY),
    () => null,
  );
  return useMemo(() => parseOcrHistory(raw), [raw]);
}
