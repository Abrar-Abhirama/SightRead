import Link from "next/link";

import { NewsBrowser } from "@/features/news/NewsBrowser";

export default function NewsPage() {
  return (
    <main className="flex flex-1 flex-col gap-8 px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Berita</h1>
        <Link href="/bookmarks" className="text-lg underline underline-offset-4">
          Simpanan dan riwayat
        </Link>
      </div>
      <NewsBrowser />
    </main>
  );
}
