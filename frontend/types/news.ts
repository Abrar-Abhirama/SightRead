export type NewsArticle = {
  id: string;
  title: string;
  summary: string;
  source_id: string;
  source_name: string;
  category: string;
  url: string;
  published_at: string | null;
};

export type NewsListResponse = {
  articles: NewsArticle[];
  categories: string[];
  source_errors: string[];
};
