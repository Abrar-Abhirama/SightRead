import { OcrHistoryList } from "@/features/history/OcrHistoryList";

export default function HistoryPage() {
  return (
    <main className="flex flex-1 flex-col gap-8 px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Riwayat OCR</h1>
      <p className="text-lg">
        Riwayat hanya disimpan di peramban ini dan dapat dihapus kapan saja.
      </p>
      <OcrHistoryList />
    </main>
  );
}
