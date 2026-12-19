"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { BookmarkButton } from "@/features/news/BookmarkButton";
import { SpeechControls } from "@/features/accessibility/SpeechControls";
import { formatPublishedDate } from "@/lib/format";
import { recordHistory } from "@/lib/news-local";
import { getNewsArticle } from "@/services/news.service";
import type { NewsArticle } from "@/types/news";

type NewsDetailProps = {
  id: string;
};

type DetailState =
  | { kind: "loading" }
  | { kind: "ready"; article: NewsArticle }
  | { kind: "error"; message: string };

export function NewsDetail({ id }: NewsDetailProps) {
  const [state, setState] = useState<DetailState>({ kind: "loading" });

  useEffect(() => {
    let active = true;
    getNewsArticle(id)
      .then((article) => {
        if (!active) return;
        recordHistory(article);
        setState({ kind: "ready", article });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message =
          error instanceof Error && error.message
            ? error.message
            : "Artikel tidak dapat dimuat saat ini.";
        setState({ kind: "error", message });
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (state.kind === "loading") {
    return (
      <p role="status" className="text-lg">
        Memuat artikel…
      </p>
    );
  }

  if (state.kind === "error") {
    return (
      <div className="flex flex-col gap-4">
        <p role="alert" className="text-lg font-medium">
          {state.message}
        </p>
        <Link href="/news" className="underline underline-offset-4">
          Kembali ke daftar berita
        </Link>
      </div>
    );
  }

  const { article } = state;
  const speechText = [article.title, article.summary].filter(Boolean).join(". ");

  return (
    <article className="flex flex-col gap-6">
      <p className="text-base">
        <span className="font-semibold">{article.source_name}</span> · {article.category}
        {article.published_at ? ` · ${formatPublishedDate(article.published_at)}` : ""}
      </p>
      <h2 className="text-3xl font-semibold leading-snug">{article.title}</h2>
      {article.summary ? (
        <p className="text-xl leading-relaxed">{article.summary}</p>
      ) : (
        <p className="text-lg">Ringkasan tidak tersedia dari sumber ini.</p>
      )}
      <p className="text-base">
        Teks lengkap hanya tersedia di situs sumber. SightRead menampilkan judul, ringkasan, dan
        tautan.
      </p>
      <div className="flex flex-wrap gap-4">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md border-2 border-current px-4 py-2 text-lg font-medium underline underline-offset-4"
        >
          Baca artikel asli di {article.source_name} (tautan baru)
        </a>
        <BookmarkButton article={article} />
      </div>
      <SpeechControls text={speechText} />
    </article>
  );
}
