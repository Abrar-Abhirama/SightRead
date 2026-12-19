import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { NewsBrowser } from "@/features/news/NewsBrowser";
import { listNews } from "@/services/news.service";

vi.mock("@/services/news.service", () => ({
  listNews: vi.fn(),
}));

const listMock = vi.mocked(listNews);

describe("NewsBrowser", () => {
  beforeEach(() => {
    window.localStorage.clear();
    listMock.mockReset();
  });

  it("shows articles with source and a link-free summary", async () => {
    listMock.mockResolvedValue({
      articles: [
        {
          id: "a1",
          title: "Harga Pangan Naik",
          summary: "Harga beras naik di pasar.",
          source_id: "cnn-indonesia",
          source_name: "CNN Indonesia",
          category: "Ekonomi",
          url: "https://www.cnnindonesia.com/ekonomi/1",
          published_at: null,
        },
      ],
      categories: ["Ekonomi"],
      source_errors: [],
    });

    render(<NewsBrowser />);

    expect(await screen.findByText("Harga Pangan Naik")).toBeInTheDocument();
    expect(screen.getByText("Harga beras naik di pasar.")).toBeInTheDocument();
  });

  it("shows a message when a source is unavailable", async () => {
    listMock.mockResolvedValue({
      articles: [],
      categories: [],
      source_errors: ["tempo-nasional"],
    });

    render(<NewsBrowser />);

    expect(await screen.findByText(/Sebagian sumber tidak dapat dimuat/)).toBeInTheDocument();
    expect(screen.getByText(/Tidak ada berita yang cocok/)).toBeInTheDocument();
  });

  it("shows an alert when the news request fails", async () => {
    listMock.mockRejectedValue(new Error("Berita tidak dapat diambil dari sumber saat ini."));

    render(<NewsBrowser />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Berita tidak dapat diambil dari sumber saat ini.",
    );
  });
});
