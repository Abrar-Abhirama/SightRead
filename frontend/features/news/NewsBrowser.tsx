"use client";

import { useMemo, useState } from "react";

import { NewsFilters } from "@/features/news/NewsFilters";
import { NewsList } from "@/features/news/NewsList";
import { useDebouncedValue, useNewsList } from "@/hooks/useNewsList";

export function NewsBrowser() {
  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query.trim(), 350);
  const state = useNewsList(category, debouncedQuery);
  const categories = useMemo(() => (state.kind === "ready" ? state.data.categories : []), [state]);

  return (
    <div className="flex flex-col gap-8">
      <NewsFilters
        query={query}
        category={category}
        categories={categories}
        onQueryChange={setQuery}
        onCategoryChange={setCategory}
      />

      {state.kind === "loading" ? (
        <p role="status" className="text-lg">
          Memuat berita…
        </p>
      ) : null}

      {state.kind === "error" ? (
        <p role="alert" className="text-lg font-medium">
          {state.message}
        </p>
      ) : null}

      {state.kind === "ready" ? (
        <>
          {state.data.source_errors.length > 0 ? (
            <p role="status" className="text-base">
              Sebagian sumber tidak dapat dimuat: {state.data.source_errors.join(", ")}.
            </p>
          ) : null}
          {state.data.articles.length === 0 ? (
            <p role="status" className="text-lg">
              Tidak ada berita yang cocok dengan pencarian atau kategori ini.
            </p>
          ) : (
            <NewsList articles={state.data.articles} />
          )}
        </>
      ) : null}
    </div>
  );
}
