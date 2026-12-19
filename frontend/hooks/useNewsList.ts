"use client";

import { useEffect, useState } from "react";

import { listNews } from "@/services/news.service";
import type { NewsListResponse } from "@/types/news";

export type NewsListState =
  | { kind: "loading" }
  | { kind: "ready"; data: NewsListResponse }
  | { kind: "error"; message: string };

type Result = { key: string; data?: NewsListResponse; message?: string };

export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

export function useNewsList(category: string | null, query: string): NewsListState {
  const key = `${category ?? ""}|${query}`;
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    let active = true;
    listNews({ category, query })
      .then((data) => {
        if (active) setResult({ key, data });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message =
          error instanceof Error && error.message
            ? error.message
            : "Berita tidak dapat dimuat saat ini.";
        setResult({ key, message });
      });
    return () => {
      active = false;
    };
  }, [category, query, key]);

  if (!result || result.key !== key) return { kind: "loading" };
  if (result.data) return { kind: "ready", data: result.data };
  return { kind: "error", message: result.message ?? "Berita tidak dapat dimuat saat ini." };
}
