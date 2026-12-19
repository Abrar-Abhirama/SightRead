"use client";

import { useEffect, useState } from "react";

type ImagePreviewProps = {
  file: File;
};

export function ImagePreview({ file }: ImagePreviewProps) {
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const reader = new FileReader();
    reader.onload = () => {
      if (!cancelled) setSource(reader.result as string);
    };
    reader.readAsDataURL(file);
    return () => {
      cancelled = true;
      reader.abort();
    };
  }, [file]);

  if (!source) {
    return null;
  }

  return (
    <figure className="flex flex-col gap-2">
      <img
        src={source}
        alt={`Pratinjau gambar ${file.name}`}
        className="max-h-96 w-auto max-w-full rounded-md border-2 border-current"
      />
      <figcaption className="text-sm">Pratinjau gambar sebelum diproses</figcaption>
    </figure>
  );
}
