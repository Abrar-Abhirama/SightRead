"use client";

import { ContrastControls } from "@/features/accessibility/ContrastControls";
import { FontControls } from "@/features/accessibility/FontControls";
import { ReadingRulerToggle } from "@/features/accessibility/ReadingRuler";
import { DataControls } from "@/features/settings/DataControls";
import { useAccessibility } from "@/hooks/useAccessibility";

export function SettingsView() {
  const { resetSettings, saveFailed } = useAccessibility();

  return (
    <div className="flex flex-col gap-12">
      {saveFailed ? (
        <p role="alert" className="rounded-md border-2 border-current p-3 text-lg">
          Pengaturan tidak dapat disimpan di peramban ini. Perubahan hanya berlaku untuk sesi ini.
        </p>
      ) : null}

      <section aria-labelledby="font-heading" className="flex flex-col gap-6">
        <h2 id="font-heading" className="text-2xl font-semibold">
          Huruf dan teks
        </h2>
        <FontControls />
      </section>

      <section aria-labelledby="display-heading" className="flex flex-col gap-6">
        <h2 id="display-heading" className="text-2xl font-semibold">
          Tampilan dan kontras
        </h2>
        <ContrastControls />
        <ReadingRulerToggle />
      </section>

      <section aria-labelledby="data-heading" className="flex flex-col gap-6">
        <h2 id="data-heading" className="text-2xl font-semibold">
          Data lokal
        </h2>
        <DataControls />
      </section>

      <section aria-labelledby="reset-heading" className="flex flex-col gap-4">
        <h2 id="reset-heading" className="text-2xl font-semibold">
          Pengaturan awal
        </h2>
        <button
          type="button"
          onClick={() => resetSettings()}
          className="w-fit rounded-md border-2 border-current px-6 py-3"
        >
          Kembalikan pengaturan tampilan ke awal
        </button>
      </section>
    </div>
  );
}
