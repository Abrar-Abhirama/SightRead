export type OcrImageInfo = {
  format: string;
  width: number;
  height: number;
};

export type OcrExtractResponse = {
  text: string;
  confidence: number | null;
  processing_ms: number;
  engine: string;
  engine_version: string;
  image: OcrImageInfo;
};
