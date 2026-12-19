"use client";

import { ACCEPT_ATTRIBUTE } from "@/lib/image-limits";

type UploadPanelProps = {
  disabled: boolean;
  onFileSelected: (file: File) => void;
};

export function UploadPanel({ disabled, onFileSelected }: UploadPanelProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="ocr-file" className="text-lg font-medium">
        Pilih gambar yang berisi teks
      </label>
      <p className="text-sm">Format JPG atau PNG, maksimal 5 MB.</p>
      <input
        id="ocr-file"
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        disabled={disabled}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFileSelected(file);
          event.target.value = "";
        }}
        className="block w-full max-w-md rounded-md border-2 border-current p-3 text-base file:mr-4 file:rounded-md file:border-0 file:bg-black file:px-4 file:py-2 file:text-white disabled:opacity-50"
      />
    </div>
  );
}
