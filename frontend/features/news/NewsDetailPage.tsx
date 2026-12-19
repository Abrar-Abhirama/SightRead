"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { NewsDetail } from "@/features/news/NewsDetail";

export function NewsDetailPage() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : "";

  return (
    <main className="flex flex-1 flex-col gap-8 px-6 py-12">
      <Link href="/news" className="text-lg underline underline-offset-4">
        Kembali ke daftar berita
      </Link>
      <NewsDetail id={id} />
    </main>
  );
}
