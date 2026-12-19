"use client";

import Link from "next/link";

import { BookmarkButton } from "@/features/news/BookmarkButton";
import { formatPublishedDate } from "@/lib/format";
import type { NewsArticle } from "@/types/news";

type NewsListProps = {
  articles: NewsArticle[];
};

export function NewsList({ articles }: NewsListProps) {
  return (
    <ul className="flex flex-col gap-6">
      {articles.map((article) => (
        <li key={article.id} className="flex flex-col gap-3 rounded-md border-2 border-current p-5">
          <p className="text-sm">
            <span className="font-semibold">{article.source_name}</span> · {article.category}
            {article.published_at ? ` · ${formatPublishedDate(article.published_at)}` : ""}
          </p>
          <h2 className="text-2xl font-semibold leading-snug">
            <Link href={`/news/${article.id}`} className="underline underline-offset-4">
              {article.title}
            </Link>
          </h2>
          {article.summary ? <p className="text-lg leading-relaxed">{article.summary}</p> : null}
          <div className="flex flex-wrap gap-3">
            <BookmarkButton article={article} />
          </div>
        </li>
      ))}
    </ul>
  );
}
