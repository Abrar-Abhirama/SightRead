"use client";

import Link from "next/link";

import { useBookmarks, useNewsHistory } from "@/hooks/useNewsLocal";
import { clearHistory, removeBookmark } from "@/lib/news-local";

export function SavedList() {
  const bookmarks = useBookmarks();
  const history = useNewsHistory();

  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="bookmarks-heading" className="flex flex-col gap-4">
        <h2 id="bookmarks-heading" className="text-2xl font-semibold">
          Berita tersimpan
        </h2>
        {bookmarks.length === 0 ? (
          <p className="text-lg">Belum ada berita yang disimpan.</p>
        ) : (
          <ul className="flex flex-col gap-4">
            {bookmarks.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col gap-2 rounded-md border-2 border-current p-4"
              >
                <Link href={`/news/${entry.id}`} className="text-xl font-semibold underline">
                  {entry.title}
                </Link>
                <p className="text-base">
                  {entry.source_name} · {entry.category}
                </p>
                <button
                  type="button"
                  onClick={() => removeBookmark(entry.id)}
                  className="w-fit rounded-md border-2 border-current px-3 py-1 text-base"
                >
                  Hapus dari simpanan
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="history-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <h2 id="history-heading" className="text-2xl font-semibold">
            Riwayat baca
          </h2>
          {history.length > 0 ? (
            <button
              type="button"
              onClick={() => clearHistory()}
              className="rounded-md border-2 border-current px-3 py-1 text-base"
            >
              Bersihkan riwayat
            </button>
          ) : null}
        </div>
        {history.length === 0 ? (
          <p className="text-lg">Belum ada riwayat baca.</p>
        ) : (
          <ol className="flex flex-col gap-3">
            {history.map((entry) => (
              <li key={entry.id} className="text-lg">
                <Link href={`/news/${entry.id}`} className="underline">
                  {entry.title}
                </Link>{" "}
                <span className="text-base">· {entry.source_name}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
