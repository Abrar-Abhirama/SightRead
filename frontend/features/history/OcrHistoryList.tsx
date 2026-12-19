"use client";

import { useState } from "react";

import { useOcrHistory } from "@/hooks/useOcrHistory";
import { copyText } from "@/lib/clipboard";
import { clearOcrHistory, removeOcrHistory } from "@/lib/ocr-history";

export function OcrHistoryList() {
  const entries = useOcrHistory();
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleCopy(text: string) {
    try {
      await copyText(text);
      setMessage("Teks berhasil disalin.");
    } catch {
      setMessage("Gagal menyalin teks. Salin secara manual.");
    }
  }

  if (entries.length === 0) {
    return <p className="text-lg">Belum ada riwayat OCR. Hasil pemindaian akan muncul di sini.</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        {confirmingClear ? (
          <div role="group" aria-label="Konfirmasi hapus riwayat" className="flex flex-wrap gap-3">
            <p className="text-lg font-semibold">Hapus semua riwayat OCR?</p>
            <button
              type="button"
              onClick={() => {
                const cleared = clearOcrHistory();
                setConfirmingClear(false);
                setMessage(cleared ? "Riwayat OCR dihapus." : "Riwayat tidak dapat dihapus.");
              }}
              className="rounded-md bg-black px-5 py-2 text-white"
            >
              Ya, hapus semua
            </button>
            <button
              type="button"
              onClick={() => setConfirmingClear(false)}
              className="rounded-md border-2 border-current px-5 py-2"
            >
              Batal
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setMessage(null);
              setConfirmingClear(true);
            }}
            className="rounded-md border-2 border-current px-5 py-2"
          >
            Hapus semua riwayat
          </button>
        )}
      </div>

      {message ? (
        <p role="status" className="text-lg">
          {message}
        </p>
      ) : null}

      <ul className="flex flex-col gap-4">
        {entries.map((entry) => {
          const date = new Date(entry.created_at).toLocaleString("id-ID", {
            timeZone: "Asia/Jakarta",
            dateStyle: "medium",
            timeStyle: "short",
          });
          const confidence = entry.confidence === null ? null : Math.round(entry.confidence * 100);
          return (
            <li
              key={entry.id}
              className="flex flex-col gap-3 rounded-md border-2 border-current p-5"
            >
              <p className="text-base">
                {date} · {entry.engine}
                {confidence !== null ? ` · keyakinan ${confidence}%` : ""}
              </p>
              <details>
                <summary className="cursor-pointer text-lg font-medium underline">
                  Lihat teks ({entry.text.length} karakter)
                </summary>
                <pre className="mt-3 whitespace-pre-wrap text-lg leading-relaxed">{entry.text}</pre>
              </details>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => void handleCopy(entry.text)}
                  className="rounded-md border-2 border-current px-4 py-2"
                >
                  Salin teks
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const removed = removeOcrHistory(entry.id);
                    setMessage(removed ? "Satu riwayat dihapus." : "Riwayat tidak dapat dihapus.");
                  }}
                  className="rounded-md border-2 border-current px-4 py-2"
                >
                  Hapus riwayat ini
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
