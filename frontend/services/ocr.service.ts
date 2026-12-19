import { apiRequest } from "@/services/api-client";
import type { OcrExtractResponse } from "@/types/ocr";

export function extractText(file: File): Promise<OcrExtractResponse> {
  const body = new FormData();
  body.append("file", file);

  return apiRequest<OcrExtractResponse>("/api/ocr/extract", {
    method: "POST",
    body,
  });
}
