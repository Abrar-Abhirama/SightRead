"use client";

import { SettingGroup } from "@/features/settings/SettingOptions";
import { useAccessibility } from "@/hooks/useAccessibility";
import type { ContrastLevel, ThemeMode } from "@/types/accessibility";

export function ContrastControls() {
  const { settings, update } = useAccessibility();

  return (
    <div className="flex flex-col gap-8">
      <SettingGroup<ThemeMode>
        name="theme"
        legend="Tema tampilan"
        hint="Pilih Ikuti sistem untuk menyesuaikan dengan pengaturan perangkat."
        value={settings.theme}
        onChange={(theme) => update({ theme })}
        options={[
          { value: "system", label: "Ikuti sistem" },
          { value: "light", label: "Terang" },
          { value: "dark", label: "Gelap" },
        ]}
      />
      <SettingGroup<ContrastLevel>
        name="contrast"
        legend="Kontras"
        hint="Kontras tinggi memakai warna hitam dan putih murni."
        value={settings.contrast}
        onChange={(contrast) => update({ contrast })}
        options={[
          { value: "standard", label: "Standar" },
          { value: "high", label: "Tinggi" },
        ]}
      />
    </div>
  );
}
