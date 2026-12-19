import { SavedList } from "@/features/news/SavedList";

export default function BookmarksPage() {
  return (
    <main className="flex flex-1 flex-col gap-8 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Simpanan dan riwayat</h1>
      <SavedList />
    </main>
  );
}
