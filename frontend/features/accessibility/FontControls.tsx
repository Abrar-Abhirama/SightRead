"use client";

import { SettingGroup } from "@/features/settings/SettingOptions";
import { useAccessibility } from "@/hooks/useAccessibility";
import type { FontFamily, FontSize, LetterSpacing, LineSpacing } from "@/types/accessibility";

export function FontControls() {
  const { settings, update } = useAccessibility();

  return (
    <div className="flex flex-col gap-8">
      <SettingGroup<FontSize>
        name="font-size"
        legend="Ukuran huruf"
        value={settings.fontSize}
        onChange={(fontSize) => update({ fontSize })}
        options={[
          { value: "normal", label: "Normal" },
          { value: "large", label: "Besar" },
          { value: "xlarge", label: "Sangat besar" },
        ]}
      />
      <SettingGroup<FontFamily>
        name="font-family"
        legend="Jenis huruf"
        value={settings.fontFamily}
        onChange={(fontFamily) => update({ fontFamily })}
        options={[
          { value: "sans", label: "Sans-serif" },
          { value: "serif", label: "Serif" },
          { value: "verdana", label: "Verdana" },
        ]}
      />
      <SettingGroup<LineSpacing>
        name="line-spacing"
        legend="Jarak antarbaris"
        value={settings.lineSpacing}
        onChange={(lineSpacing) => update({ lineSpacing })}
        options={[
          { value: "normal", label: "Normal" },
          { value: "relaxed", label: "Renggang" },
          { value: "loose", label: "Sangat renggang" },
        ]}
      />
      <SettingGroup<LetterSpacing>
        name="letter-spacing"
        legend="Jarak antarhuruf"
        value={settings.letterSpacing}
        onChange={(letterSpacing) => update({ letterSpacing })}
        options={[
          { value: "normal", label: "Normal" },
          { value: "wide", label: "Lebar" },
        ]}
      />
    </div>
  );
}
