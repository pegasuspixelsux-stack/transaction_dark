"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_MAINTENANCE, type MaintenanceState } from "@/lib/maintenance";

type Result = { ok: true } | { ok: false; error: string };

interface MaintenanceContextValue {
  /** `loading` until the first read; `forbidden` for roles that can't manage it. */
  status: "loading" | "ready" | "forbidden" | "error";
  state: MaintenanceState;
  saving: boolean;
  /** Persist new settings (switch and/or message). */
  save: (next: { enabled: boolean; message: string }) => Promise<Result>;
}

const Ctx = createContext<MaintenanceContextValue | null>(null);

/** One shared copy of the maintenance state, so the sidebar switch and the page never disagree. */
export function MaintenanceProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const [status, setStatus] = useState<MaintenanceContextValue["status"]>(enabled ? "loading" : "forbidden");
  const [state, setState] = useState<MaintenanceState>(DEFAULT_MAINTENANCE);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    fetch("/api/admin/maintenance", { cache: "no-store" })
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) return setStatus(res.status === 403 ? "forbidden" : "error");
        setState((await res.json()).maintenance as MaintenanceState);
        setStatus("ready");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  const save = useCallback<MaintenanceContextValue["save"]>(async (next) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/maintenance", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, error: data.error ?? "No pudimos guardar el cambio." };
      setState(data.maintenance as MaintenanceState);
      return { ok: true };
    } catch {
      return { ok: false, error: "No pudimos conectar con el servidor." };
    } finally {
      setSaving(false);
    }
  }, []);

  const value = useMemo(() => ({ status, state, saving, save }), [status, state, saving, save]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useMaintenance(): MaintenanceContextValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useMaintenance must be used inside <MaintenanceProvider>");
  return ctx;
}
