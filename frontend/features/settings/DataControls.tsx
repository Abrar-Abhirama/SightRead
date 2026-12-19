"use client";

import { useState } from "react";

import { useAccessibility } from "@/hooks/useAccessibility";

export function DataControls() {
  const { clearAllLocalData } = useAccessibility();
  const [confirming, setConfirming] = useState(false);
  const [status, setStatus] = useState<{ kind: "success" | "error"; message: string } | null>(null);

  function handleConfirm() {
    const cleared = clearAllLocalData();
    setConfirming(false);
    setStatus(
      cleared
        ? {
            kind: "success",
            message: "Semua data lokal telah dihapus dan pengaturan dikembalikan ke awal.",
          }
        : { kind: "error", message: "Data lokal tidak dapat dihapus. Coba lagi." },
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg">
        Riwayat OCR, berita tersimpan, riwayat baca, dan pengaturan disimpan hanya di perangkat ini.
        Menghapus data tidak dapat dibatalkan.
      </p>
      {confirming ? (
        <div role="group" aria-label="Konfirmasi hapus data" className="flex flex-wrap gap-3">
          <p className="w-full text-lg font-semibold">Yakin ingin menghapus semua data lokal?</p>
          <button
            type="button"
            onClick={handleConfirm}
            className="rounded-md bg-black px-6 py-3 text-white"
          >
            Ya, hapus semua
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="rounded-md border-2 border-current px-6 py-3"
          >
            Batal
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            setStatus(null);
            setConfirming(true);
          }}
          className="w-fit rounded-md border-2 border-current px-6 py-3"
        >
          Hapus semua data lokal
        </button>
      )}
      {status ? (
        <p role={status.kind === "error" ? "alert" : "status"} className="text-lg">
          {status.message}
        </p>
      ) : null}
    </div>
  );
}
