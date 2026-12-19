import { apiRequest } from "@/services/api-client";
import type { NewsArticle, NewsListResponse } from "@/types/news";

export type NewsFilters = {
  category?: string | null;
  query?: string | null;
};

export function listNews(filters: NewsFilters = {}): Promise<NewsListResponse> {
  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.query && filters.query.trim().length > 0) params.set("q", filters.query.trim());
  const suffix = params.toString().length > 0 ? `?${params.toString()}` : "";
  return apiRequest<NewsListResponse>(`/api/news${suffix}`);
}

export function getNewsArticle(id: string): Promise<NewsArticle> {
  return apiRequest<NewsArticle>(`/api/news/${encodeURIComponent(id)}`);
}
