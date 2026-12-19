import { readStored, writeStored } from "@/lib/storage";
import type { NewsArticle } from "@/types/news";

export type SavedArticle = {
  id: string;
  title: string;
  source_name: string;
  category: string;
  url: string;
  saved_at: string;
};

export type HistoryEntry = {
  id: string;
  title: string;
  source_name: string;
  url: string;
  opened_at: string;
};

export const BOOKMARKS_KEY = "news.bookmarks";
export const HISTORY_KEY = "news.history";
export const HISTORY_LIMIT = 50;

const listeners = new Set<() => void>();

function hasIdAndTitle(entry: unknown): entry is { id: string; title: string } {
  return (
    typeof entry === "object" &&
    entry !== null &&
    typeof (entry as { id?: unknown }).id === "string" &&
    typeof (entry as { title?: unknown }).title === "string"
  );
}

function isSavedArticleList(value: unknown): value is SavedArticle[] {
  return Array.isArray(value) && value.every(hasIdAndTitle);
}

function isHistoryList(value: unknown): value is HistoryEntry[] {
  return Array.isArray(value) && value.every(hasIdAndTitle);
}

export function parseBookmarks(raw: string): SavedArticle[] {
  return parseStoredList(raw, isSavedArticleList);
}

export function parseHistory(raw: string): HistoryEntry[] {
  return parseStoredList(raw, isHistoryList);
}

function parseStoredList<T>(raw: string, isValid: (value: unknown) => value is T[]): T[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function readBookmarks(): SavedArticle[] {
  return readStored<SavedArticle[]>(BOOKMARKS_KEY, [], isSavedArticleList);
}

export function readHistory(): HistoryEntry[] {
  return readStored<HistoryEntry[]>(HISTORY_KEY, [], isHistoryList);
}

export function readRawStored(key: string): string {
  if (typeof window === "undefined") return "[]";
  return window.localStorage.getItem(`sightread.${key}`) ?? "[]";
}

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeLocalNews(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function toggleBookmark(article: NewsArticle): boolean {
  const current = readBookmarks();
  const exists = current.some((entry) => entry.id === article.id);
  const next = exists
    ? current.filter((entry) => entry.id !== article.id)
    : [
        {
          id: article.id,
          title: article.title,
          source_name: article.source_name,
          category: article.category,
          url: article.url,
          saved_at: new Date().toISOString(),
        },
        ...current,
      ];
  writeStored(BOOKMARKS_KEY, next);
  notify();
  return !exists;
}

export function removeBookmark(id: string): void {
  writeStored(
    BOOKMARKS_KEY,
    readBookmarks().filter((entry) => entry.id !== id),
  );
  notify();
}

export function recordHistory(article: NewsArticle): void {
  const next: HistoryEntry[] = [
    {
      id: article.id,
      title: article.title,
      source_name: article.source_name,
      url: article.url,
      opened_at: new Date().toISOString(),
    },
    ...readHistory().filter((entry) => entry.id !== article.id),
  ].slice(0, HISTORY_LIMIT);
  writeStored(HISTORY_KEY, next);
  notify();
}

export function clearHistory(): void {
  writeStored(HISTORY_KEY, []);
  notify();
}
