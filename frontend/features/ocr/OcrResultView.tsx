"use client";

import { useState } from "react";

import { SpeechControls } from "@/features/accessibility/SpeechControls";
import { copyText } from "@/lib/clipboard";
import { buildTextFileName, downloadTextFile } from "@/lib/text-export";
import type { OcrExtractResponse } from "@/types/ocr";

type OcrResultViewProps = {
  result: OcrExtractResponse;
  text: string;
  onTextChange: (text: string) => void;
};

type ActionFeedback = { kind: "success" | "error"; message: string } | null;

export function OcrResultView({ result, text, onTextChange }: OcrResultViewProps) {
  const [feedback, setFeedback] = useState<ActionFeedback>(null);
  const hasText = text.trim().length > 0;
  const confidencePercent = result.confidence === null ? null : Math.round(result.confidence * 100);

  async function handleCopy() {
    try {
      await copyText(text);
      setFeedback({ kind: "success", message: "Teks berhasil disalin." });
    } catch {
      setFeedback({ kind: "error", message: "Gagal menyalin teks. Salin secara manual." });
    }
  }

  function handleDownload() {
    downloadTextFile(text, buildTextFileName());
    setFeedback({ kind: "success", message: "Berkas teks sedang diunduh." });
  }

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
        onChange={(event) => {
          setFeedback(null);
          onTextChange(event.target.value);
        }}
        rows={12}
        className="w-full rounded-md border-2 border-current p-4 text-lg leading-relaxed"
      />
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleCopy}
          disabled={!hasText}
          className="rounded-md bg-black px-6 py-3 text-white disabled:opacity-50"
        >
          Salin teks
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!hasText}
          className="rounded-md border-2 border-current px-6 py-3 disabled:opacity-50"
        >
          Unduh sebagai .txt
        </button>
      </div>
      <SpeechControls text={text} />

      {feedback ? (
        <p role={feedback.kind === "error" ? "alert" : "status"} className="text-base">
          {feedback.message}
        </p>
      ) : null}
    </section>
  );
}
