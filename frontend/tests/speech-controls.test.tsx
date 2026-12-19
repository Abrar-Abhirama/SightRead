import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SpeechControls } from "@/features/accessibility/SpeechControls";

type FakeUtterance = {
  text: string;
  lang: string;
  rate: number;
  voice: SpeechSynthesisVoice | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
};

class FakeSpeechUtterance implements FakeUtterance {
  text: string;
  lang = "";
  rate = 1;
  voice: SpeechSynthesisVoice | null = null;
  onend: (() => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

let spoken: FakeUtterance[] = [];
let synth: {
  speak: ReturnType<typeof vi.fn>;
  cancel: ReturnType<typeof vi.fn>;
  pause: ReturnType<typeof vi.fn>;
  resume: ReturnType<typeof vi.fn>;
  getVoices: ReturnType<typeof vi.fn>;
  addEventListener: ReturnType<typeof vi.fn>;
  removeEventListener: ReturnType<typeof vi.fn>;
};

function installSpeechSynthesis(voices: Array<{ lang: string; voiceURI: string }>) {
  spoken = [];
  synth = {
    speak: vi.fn((utterance: FakeUtterance) => {
      spoken.push(utterance);
    }),
    cancel: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    getVoices: vi.fn(() => voices),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal("SpeechSynthesisUtterance", FakeSpeechUtterance);
  Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
}

function removeSpeechSynthesis() {
  Reflect.deleteProperty(window, "speechSynthesis");
  vi.unstubAllGlobals();
}

describe("SpeechControls", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    removeSpeechSynthesis();
  });

  it("explains that the browser lacks speech support", () => {
    removeSpeechSynthesis();

    render(<SpeechControls text="Teks uji" />);

    expect(screen.getByText(/tidak mendukung pembacaan suara/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Putar suara" }).hasAttribute("disabled")).toBe(true);
  });

  it("disables playback when there is no text", () => {
    installSpeechSynthesis([{ lang: "id-ID", voiceURI: "id" }]);

    render(<SpeechControls text="   " />);

    expect(screen.getByRole("button", { name: "Putar suara" }).hasAttribute("disabled")).toBe(true);
  });

  it("speaks each chunk in Indonesian with the selected voice", () => {
    installSpeechSynthesis([{ lang: "id-ID", voiceURI: "id-voice" }]);
    render(<SpeechControls text="Kalimat satu. Kalimat dua." />);

    fireEvent.click(screen.getByRole("button", { name: "Putar suara" }));

    expect(synth.cancel).toHaveBeenCalled();
    expect(spoken.map((item) => item.text)).toEqual(["Kalimat satu. Kalimat dua."]);
    expect(spoken[0].lang).toBe("id-ID");
    expect(spoken[0].voice?.voiceURI).toBe("id-voice");
    expect(screen.getByRole("button", { name: "Jeda" })).toBeTruthy();
  });

  it("pauses, resumes and stops playback", () => {
    installSpeechSynthesis([]);
    render(<SpeechControls text="Teks uji" />);

    fireEvent.click(screen.getByRole("button", { name: "Putar suara" }));
    fireEvent.click(screen.getByRole("button", { name: "Jeda" }));
    expect(synth.pause).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Lanjutkan" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Lanjutkan" }));
    expect(synth.resume).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Hentikan" }));
    expect(synth.cancel).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: "Putar suara" })).toBeTruthy();
  });

  it("returns to idle once the last chunk ends", () => {
    installSpeechSynthesis([]);
    render(<SpeechControls text="Teks uji" />);

    fireEvent.click(screen.getByRole("button", { name: "Putar suara" }));
    act(() => {
      spoken[0].onend?.();
    });

    expect(screen.getByRole("button", { name: "Putar suara" })).toBeTruthy();
  });

  it("shows an error when speech fails", () => {
    installSpeechSynthesis([]);
    render(<SpeechControls text="Teks uji" />);

    fireEvent.click(screen.getByRole("button", { name: "Putar suara" }));
    act(() => {
      spoken[0].onerror?.({ error: "synthesis-failed" });
    });

    expect(screen.getByRole("alert").textContent).toContain("Pembacaan suara gagal");
  });

  it("ignores cancellation errors caused by stopping playback", () => {
    installSpeechSynthesis([]);
    render(<SpeechControls text="Teks uji" />);

    fireEvent.click(screen.getByRole("button", { name: "Putar suara" }));
    act(() => {
      spoken[0].onerror?.({ error: "interrupted" });
    });

    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("saves the speech rate and uses it for the next playback", () => {
    installSpeechSynthesis([]);
    render(<SpeechControls text="Teks uji" />);

    fireEvent.change(screen.getByLabelText(/kecepatan bicara/i), { target: { value: "1.5" } });

    expect(screen.getByText("Kecepatan bicara: 1.5x")).toBeTruthy();
    expect(window.localStorage.getItem("sightread.speech.rate")).toBe("1.5");

    fireEvent.click(screen.getByRole("button", { name: "Putar suara" }));
    expect(spoken[0].rate).toBe(1.5);
  });

  it("reports when no Indonesian voice is installed", () => {
    installSpeechSynthesis([{ lang: "en-US", voiceURI: "en" }]);
    render(<SpeechControls text="Teks uji" />);

    expect(screen.getByText(/suara bahasa indonesia tidak ditemukan/i)).toBeTruthy();
  });
});
