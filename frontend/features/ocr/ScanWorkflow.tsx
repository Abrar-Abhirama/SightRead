"use client";

import { useEffect, useRef, useState } from "react";

import { ImagePreview } from "@/features/ocr/ImagePreview";
import { OcrResultView } from "@/features/ocr/OcrResultView";
import { UploadPanel } from "@/features/ocr/UploadPanel";
import { useOcr } from "@/hooks/useOcr";
import { addOcrHistory } from "@/lib/ocr-history";
import { validateImageFile } from "@/lib/image-validation";

export function ScanWorkflow() {
  const [file, setFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [edits, setEdits] = useState<string | null>(null);
  const { state, run, reset } = useOcr();
  const recordedResult = useRef<unknown>(null);

  useEffect(() => {
    if (state.kind !== "success" || recordedResult.current === state.result) return;
    recordedResult.current = state.result;
    addOcrHistory(state.result);
  }, [state]);

  const isProcessing = state.kind === "processing";

  function handleFileSelected(selected: File) {
    const error = validateImageFile(selected);
    setEdits(null);
    reset();
    setValidationError(error);
    setFile(error ? null : selected);
  }

  function handleProcess() {
    if (!file) return;
    setEdits(null);
    void run(file);
  }

  function handleClear() {
    setFile(null);
    setValidationError(null);
    setEdits(null);
    reset();
  }

  return (
    <div className="flex flex-col gap-8">
      <UploadPanel disabled={isProcessing} onFileSelected={handleFileSelected} />

      {validationError ? (
        <p role="alert" className="rounded-md border-2 border-current p-3">
          {validationError}
        </p>
      ) : null}

      {file ? (
        <div className="flex flex-col gap-4">
          <ImagePreview file={file} />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleProcess}
              disabled={isProcessing}
              className="rounded-md bg-black px-6 py-3 text-white disabled:opacity-50"
            >
              Proses gambar
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={isProcessing}
              className="rounded-md border-2 border-current px-6 py-3 disabled:opacity-50"
            >
              Pilih gambar lain
            </button>
          </div>
        </div>
      ) : null}

      {state.kind === "processing" ? (
        <p role="status" aria-live="polite" className="text-lg">
          Memproses gambar, mohon tunggu...
        </p>
      ) : null}

      {state.kind === "error" ? (
        <p role="alert" className="rounded-md border-2 border-current p-3">
          {state.message}
        </p>
      ) : null}

      {state.kind === "success" ? (
        <OcrResultView
          result={state.result}
          text={edits ?? state.result.text}
          onTextChange={setEdits}
        />
      ) : null}
    </div>
  );
}
