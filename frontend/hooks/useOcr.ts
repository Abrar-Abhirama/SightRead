"use client";

import { useCallback, useState } from "react";

import { ApiError } from "@/services/api-client";
import { extractText } from "@/services/ocr.service";
import type { OcrExtractResponse } from "@/types/ocr";

export type OcrState =
  | { kind: "idle" }
  | { kind: "processing" }
  | { kind: "success"; result: OcrExtractResponse }
  | { kind: "error"; message: string };

const CONNECTION_ERROR_MESSAGE =
  "Tidak dapat terhubung ke server OCR. Pastikan backend sedang berjalan.";

export function useOcr() {
  const [state, setState] = useState<OcrState>({ kind: "idle" });

  const run = useCallback(async (file: File) => {
    setState({ kind: "processing" });
    try {
      const result = await extractText(file);
      setState({ kind: "success", result });
    } catch (error) {
      setState({ kind: "error", message: toErrorMessage(error) });
    }
  }, []);

  const reset = useCallback(() => setState({ kind: "idle" }), []);

  return { state, run, reset };
}

function toErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  return CONNECTION_ERROR_MESSAGE;
}
