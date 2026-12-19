"use client";

import { useMemo, useSyncExternalStore } from "react";

import {
  BOOKMARKS_KEY,
  HISTORY_KEY,
  type HistoryEntry,
  type SavedArticle,
  parseBookmarks,
  parseHistory,
  readRawStored,
  subscribeLocalNews,
} from "@/lib/news-local";

const EMPTY = "[]";

function noServerSnapshot(): string {
  return EMPTY;
}

export function useBookmarks(): SavedArticle[] {
  const raw = useSyncExternalStore(
    subscribeLocalNews,
    () => readRawStored(BOOKMARKS_KEY),
    noServerSnapshot,
  );
  return useMemo(() => parseBookmarks(raw), [raw]);
}

export function useNewsHistory(): HistoryEntry[] {
  const raw = useSyncExternalStore(
    subscribeLocalNews,
    () => readRawStored(HISTORY_KEY),
    noServerSnapshot,
  );
  return useMemo(() => parseHistory(raw), [raw]);
}
