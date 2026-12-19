import { beforeEach, describe, expect, it } from "vitest";

import {
  HISTORY_LIMIT,
  parseBookmarks,
  parseHistory,
  readBookmarks,
  readHistory,
  recordHistory,
  toggleBookmark,
} from "@/lib/news-local";
import type { NewsArticle } from "@/types/news";

function article(id: string): NewsArticle {
  return {
    id,
    title: `Judul ${id}`,
    summary: "Ringkasan",
    source_id: "cnn-indonesia",
    source_name: "CNN Indonesia",
    category: "Ekonomi",
    url: `https://www.cnnindonesia.com/ekonomi/${id}`,
    published_at: null,
  };
}

describe("news bookmarks", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("toggles a bookmark on and off", () => {
    expect(toggleBookmark(article("a"))).toBe(true);
    expect(readBookmarks().map((entry) => entry.id)).toEqual(["a"]);

    expect(toggleBookmark(article("a"))).toBe(false);
    expect(readBookmarks()).toEqual([]);
  });

  it("ignores corrupted stored bookmarks", () => {
    expect(parseBookmarks("bukan json")).toEqual([]);
    expect(parseBookmarks('{"id":"x"}')).toEqual([]);
    expect(parseBookmarks('[{"id":1}]')).toEqual([]);
  });
});

describe("news history", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("keeps the most recent article first and removes repeats", () => {
    recordHistory(article("a"));
    recordHistory(article("b"));
    recordHistory(article("a"));

    expect(readHistory().map((entry) => entry.id)).toEqual(["a", "b"]);
  });

  it("caps the history length", () => {
    for (let index = 0; index < HISTORY_LIMIT + 5; index += 1) {
      recordHistory(article(`id-${index}`));
    }

    expect(readHistory()).toHaveLength(HISTORY_LIMIT);
  });

  it("parses only well formed history entries", () => {
    expect(parseHistory('[{"id":"a","title":"t"}]')).toHaveLength(1);
    expect(parseHistory("null")).toEqual([]);
  });
});
