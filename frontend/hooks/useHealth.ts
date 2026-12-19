"use client";

import { useEffect, useState } from "react";

import { getHealth } from "@/services/health.service";
import type { HealthResponse } from "@/types/api";

export type HealthState =
  | { kind: "loading" }
  | { kind: "ready"; data: HealthResponse }
  | { kind: "error"; message: string };

export function useHealth(): HealthState {
  const [state, setState] = useState<HealthState>({ kind: "loading" });

  useEffect(() => {
    let active = true;

    getHealth()
      .then((data) => {
        if (active) setState({ kind: "ready", data });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            kind: "error",
            message: error instanceof Error ? error.message : "Gagal terhubung ke backend",
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return state;
}
