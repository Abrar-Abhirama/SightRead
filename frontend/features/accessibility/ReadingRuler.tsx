"use client";

import { useEffect, useRef } from "react";

import { useAccessibility } from "@/hooks/useAccessibility";

const BAND_HEIGHT_PX = 36;
const KEY_STEP_PX = 28;

const EDITABLE_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);

export function ReadingRuler() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const band = ref.current;
    if (!band) return;
    let y = 0;
    let visible = false;

    const place = (nextY: number) => {
      const maxY = window.innerHeight - BAND_HEIGHT_PX;
      y = Math.min(Math.max(nextY, 0), Math.max(maxY, 0));
      band.style.transform = `translateY(${y}px)`;
    };

    const show = () => {
      if (!visible) {
        visible = true;
        band.style.opacity = "1";
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      show();
      place(event.clientY - BAND_HEIGHT_PX / 2);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (EDITABLE_TAGS.has(target.tagName) || target.isContentEditable)) return;
      if (event.key === "ArrowDown") {
        show();
        place(y + KEY_STEP_PX);
        event.preventDefault();
      } else if (event.key === "ArrowUp") {
        show();
        place(y - KEY_STEP_PX);
        event.preventDefault();
      }
    };

    place(0);
    band.style.opacity = "0";
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="reading-ruler pointer-events-none fixed inset-x-0 top-0 z-50"
      style={{ height: BAND_HEIGHT_PX }}
    />
  );
}

export function ReadingRulerToggle() {
  const { settings, update } = useAccessibility();

  return (
    <label className="flex items-center gap-3 text-lg">
      <input
        type="checkbox"
        checked={settings.readingRuler}
        onChange={(event) => update({ readingRuler: event.target.checked })}
        className="h-6 w-6"
      />
      Penggaris baca (garis sorot yang mengikuti kursor; panah atas dan bawah untuk keyboard)
    </label>
  );
}
