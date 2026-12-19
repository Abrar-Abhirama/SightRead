"use client";

import { useSpeech } from "@/hooks/useSpeech";
import { MAX_SPEECH_RATE, MIN_SPEECH_RATE } from "@/lib/tts";

type SpeechControlsProps = {
  text: string;
};

export function SpeechControls({ text }: SpeechControlsProps) {
  const speech = useSpeech();
  const hasText = text.trim().length > 0;
  const available = speech.supported === true && hasText;

  const primaryLabel =
    speech.status === "speaking"
      ? "Jeda"
      : speech.status === "paused"
        ? "Lanjutkan"
        : "Putar suara";

  function handlePrimary() {
    if (speech.status === "speaking") speech.pause();
    else if (speech.status === "paused") speech.resume();
    else speech.play(text);
  }

  const statusMessage =
    speech.status === "speaking"
      ? "Sedang membacakan teks."
      : speech.status === "paused"
        ? "Pembacaan dijeda."
        : "";

  return (
    <section aria-labelledby="speech-heading" className="flex flex-col gap-4">
      <h2 id="speech-heading" className="text-2xl font-semibold">
        Pembacaan suara
      </h2>

      {speech.supported === false ? (
        <p role="status" className="rounded-md border-2 border-current p-3">
          Browser ini tidak mendukung pembacaan suara. Gunakan browser lain untuk fitur ini.
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handlePrimary}
          disabled={!available}
          className="rounded-md bg-black px-6 py-3 text-white disabled:opacity-50"
        >
          {primaryLabel}
        </button>
        <button
          type="button"
          onClick={speech.stop}
          disabled={!available || speech.status === "idle"}
          className="rounded-md border-2 border-current px-6 py-3 disabled:opacity-50"
        >
          Hentikan
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="speech-rate" className="text-lg font-medium">
          Kecepatan bicara: {speech.rate.toFixed(1)}x
        </label>
        <input
          id="speech-rate"
          type="range"
          min={MIN_SPEECH_RATE}
          max={MAX_SPEECH_RATE}
          step={0.1}
          value={speech.rate}
          onChange={(event) => speech.setRate(Number(event.target.value))}
          className="w-full max-w-md"
        />
        <p className="text-sm">Perubahan kecepatan berlaku untuk pembacaan berikutnya.</p>
      </div>

      <p className="text-sm">
        {speech.hasIndonesianVoice
          ? "Suara bahasa Indonesia tersedia di perangkat ini."
          : "Suara bahasa Indonesia tidak ditemukan. Browser akan memakai suara default."}
      </p>

      <p role="status" aria-live="polite">
        {statusMessage}
      </p>

      {speech.error ? (
        <p role="alert" className="rounded-md border-2 border-current p-3">
          {speech.error}
        </p>
      ) : null}
    </section>
  );
}
