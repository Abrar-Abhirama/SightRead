"use client";

import type { OcrExtractResponse } from "@/types/ocr";

type OcrResultViewProps = {
  result: OcrExtractResponse;
  text: string;
  onTextChange: (text: string) => void;
};

export function OcrResultView({ result, text, onTextChange }: OcrResultViewProps) {
  const confidencePercent = result.confidence === null ? null : Math.round(result.confidence * 100);

  return (
    <section aria-labelledby="ocr-result-heading" className="flex flex-col gap-4">
      <h2 id="ocr-result-heading" className="text-2xl font-semibold">
        Hasil OCR
      </h2>
      <p className="text-sm">
        Waktu proses: {result.processing_ms} ms
        {confidencePercent !== null ? `, tingkat keyakinan rata-rata: ${confidencePercent}%` : ""}
      </p>
      <p className="rounded-md border-2 border-current p-3 text-sm">
        Hasil OCR bukan sumber informasi medis yang terverifikasi. Periksa kembali nama obat, dosis,
        dan instruksi penting sebelum digunakan.
      </p>
      <label htmlFor="ocr-text" className="text-lg font-medium">
        Teks hasil ekstraksi (dapat diedit)
      </label>
      <textarea
        id="ocr-text"
        value={text}
        onChange={(event) => onTextChange(event.target.value)}
        rows={12}
        className="w-full rounded-md border-2 border-current p-4 text-lg leading-relaxed"
      />
    </section>
  );
}
