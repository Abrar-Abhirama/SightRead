import { ACCEPTED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/image-limits";

export function validateImageFile(file: File): string | null {
  if (file.size === 0) {
    return "File kosong. Pilih gambar lain.";
  }
  if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return "Format gambar harus JPG atau PNG.";
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return `Ukuran file melebihi ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB.`;
  }
  return null;
}
