import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ScanWorkflow } from "@/features/ocr/ScanWorkflow";
import { ApiError } from "@/services/api-client";
import { extractText } from "@/services/ocr.service";
import type { OcrExtractResponse } from "@/types/ocr";

vi.mock("@/services/ocr.service", () => ({
  extractText: vi.fn(),
}));

const extractMock = vi.mocked(extractText);

function response(text: string): OcrExtractResponse {
  return {
    text,
    confidence: 0.91,
    processing_ms: 42,
    engine: "tesseract",
    engine_version: "5.5.5",
    image: { format: "PNG", width: 320, height: 200 },
  };
}

function pickFile(name: string, type: string, size = 1024): File {
  return new File([new Uint8Array(size)], name, { type });
}

function selectFile(file: File) {
  const input = document.getElementById("ocr-file") as HTMLInputElement;
  fireEvent.change(input, { target: { files: [file] } });
}

describe("ScanWorkflow", () => {
  beforeEach(() => {
    window.localStorage.clear();
    extractMock.mockReset();
  });

  it("rejects an unsupported file type before uploading", () => {
    render(<ScanWorkflow />);

    selectFile(pickFile("catatan.txt", "text/plain"));

    expect(screen.getByRole("alert").textContent).toMatch(/JPG|PNG|format/i);
    expect(extractMock).not.toHaveBeenCalled();
  });

  it("shows the OCR result and saves it to history", async () => {
    extractMock.mockResolvedValue(response("OBAT PARACETAMOL"));
    render(<ScanWorkflow />);

    selectFile(pickFile("label.png", "image/png"));
    fireEvent.click(await screen.findByRole("button", { name: "Proses gambar" }));

    const editor = (await screen.findByLabelText(/Teks hasil ekstraksi/)) as HTMLTextAreaElement;
    expect(editor.value).toBe("OBAT PARACETAMOL");
    await waitFor(() => {
      const stored = window.localStorage.getItem("sightread.ocr.history") ?? "";
      expect(stored).toContain("OBAT PARACETAMOL");
    });
  });

  it("keeps user edits in the editor", async () => {
    extractMock.mockResolvedValue(response("paracetamol 500 mg"));
    render(<ScanWorkflow />);

    selectFile(pickFile("label.png", "image/png"));
    fireEvent.click(await screen.findByRole("button", { name: "Proses gambar" }));
    const editor = (await screen.findByLabelText(/Teks hasil ekstraksi/)) as HTMLTextAreaElement;
    fireEvent.change(editor, { target: { value: "paracetamol 500 mg, 3 kali sehari" } });

    expect(editor.value).toBe("paracetamol 500 mg, 3 kali sehari");
  });

  it("shows the API error message when processing fails", async () => {
    extractMock.mockRejectedValue(
      new ApiError("Tidak ada teks yang terdeteksi pada gambar.", 422, "no_text_detected"),
    );
    render(<ScanWorkflow />);

    selectFile(pickFile("label.png", "image/png"));
    fireEvent.click(await screen.findByRole("button", { name: "Proses gambar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Tidak ada teks yang terdeteksi pada gambar.",
    );
    expect(window.localStorage.getItem("sightread.ocr.history")).toBeNull();
  });

  it("shows a connection message when the backend is unreachable", async () => {
    extractMock.mockRejectedValue(new TypeError("Failed to fetch"));
    render(<ScanWorkflow />);

    selectFile(pickFile("label.png", "image/png"));
    fireEvent.click(await screen.findByRole("button", { name: "Proses gambar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/server OCR/);
  });
});
