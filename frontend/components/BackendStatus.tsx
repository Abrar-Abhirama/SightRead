"use client";

import { useHealth } from "@/hooks/useHealth";

export function BackendStatus() {
  const health = useHealth();

  if (health.kind === "loading") {
    return <p role="status">Memeriksa koneksi ke backend...</p>;
  }

  if (health.kind === "error") {
    return <p role="alert">Backend tidak dapat dihubungi: {health.message}</p>;
  }

  return (
    <p role="status">
      Backend terhubung. Status: {health.data.status}, versi: {health.data.version}
    </p>
  );
}
