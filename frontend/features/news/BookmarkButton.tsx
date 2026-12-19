"use client";

import { useBookmarks } from "@/hooks/useNewsLocal";
import { toggleBookmark } from "@/lib/news-local";
import type { NewsArticle } from "@/types/news";

type BookmarkButtonProps = {
  article: NewsArticle;
};

export function BookmarkButton({ article }: BookmarkButtonProps) {
  const bookmarks = useBookmarks();
  const saved = bookmarks.some((entry) => entry.id === article.id);

  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => toggleBookmark(article)}
      className="rounded-md border-2 border-current px-4 py-2 text-lg font-medium"
    >
      {saved ? "Hapus dari simpanan" : "Simpan berita"}
    </button>
  );
}
