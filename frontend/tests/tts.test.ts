import { describe, expect, it } from "vitest";

import { MAX_CHUNK_LENGTH, clampSpeechRate, findIndonesianVoice, splitIntoChunks } from "@/lib/tts";

function voice(lang: string, voiceURI: string): SpeechSynthesisVoice {
  return { lang, voiceURI, name: voiceURI } as SpeechSynthesisVoice;
}

describe("splitIntoChunks", () => {
  it("keeps short text as a single chunk", () => {
    expect(splitIntoChunks("Obat ini diminum sesudah makan.")).toEqual([
      "Obat ini diminum sesudah makan.",
    ]);
  });

  it("splits text on sentences and newlines without losing words", () => {
    const text = "Kalimat pertama. Kalimat kedua!\nKalimat ketiga?";
    const chunks = splitIntoChunks(text, 20);

    expect(chunks.join(" ")).toBe("Kalimat pertama. Kalimat kedua! Kalimat ketiga?");
    expect(chunks.every((chunk) => chunk.length <= 20)).toBe(true);
  });

  it("splits a very long sentence at word boundaries", () => {
    const words = Array.from({ length: 80 }, (_, index) => `kata${index}`);
    const chunks = splitIntoChunks(words.join(" "));

    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.length <= MAX_CHUNK_LENGTH)).toBe(true);
    expect(chunks.join(" ")).toBe(words.join(" "));
  });

  it("returns no chunks for blank text", () => {
    expect(splitIntoChunks("   \n  ")).toEqual([]);
  });
});

describe("findIndonesianVoice", () => {
  it("prefers the exact id-ID voice", () => {
    const voices = [voice("en-US", "a"), voice("id-ID", "b"), voice("id", "c")];

    expect(findIndonesianVoice(voices)?.voiceURI).toBe("b");
  });

  it("falls back to any Indonesian voice", () => {
    const voices = [voice("en-US", "a"), voice("id", "c")];

    expect(findIndonesianVoice(voices)?.voiceURI).toBe("c");
  });

  it("returns null when no Indonesian voice exists", () => {
    expect(findIndonesianVoice([voice("en-US", "a")])).toBeNull();
    expect(findIndonesianVoice([])).toBeNull();
  });
});

describe("clampSpeechRate", () => {
  it("keeps rates inside the supported range", () => {
    expect(clampSpeechRate(0.1)).toBe(0.5);
    expect(clampSpeechRate(3)).toBe(2);
    expect(clampSpeechRate(1.25)).toBe(1.25);
  });

  it("falls back to the default for non-finite values", () => {
    expect(clampSpeechRate(Number.NaN)).toBe(1);
    expect(clampSpeechRate(Number.POSITIVE_INFINITY)).toBe(1);
  });
});
