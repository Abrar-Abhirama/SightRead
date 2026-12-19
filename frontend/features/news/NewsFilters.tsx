"use client";

type NewsFiltersProps = {
  query: string;
  category: string | null;
  categories: string[];
  onQueryChange: (query: string) => void;
  onCategoryChange: (category: string | null) => void;
};

export function NewsFilters({
  query,
  category,
  categories,
  onQueryChange,
  onCategoryChange,
}: NewsFiltersProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end">
      <div className="flex flex-1 flex-col gap-2">
        <label htmlFor="news-search" className="text-lg font-medium">
          Cari berita
        </label>
        <input
          id="news-search"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Contoh: harga pangan"
          className="rounded-md border-2 border-current p-3 text-lg"
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="news-category" className="text-lg font-medium">
          Kategori
        </label>
        <select
          id="news-category"
          value={category ?? ""}
          onChange={(event) =>
            onCategoryChange(event.target.value === "" ? null : event.target.value)
          }
          className="rounded-md border-2 border-current p-3 text-lg"
        >
          <option value="">Semua kategori</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
