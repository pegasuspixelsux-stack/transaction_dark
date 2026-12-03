"use client";

import { useState } from "react";
import { Wrench } from "lucide-react";
import { useMaintenance } from "@/lib/admin/maintenance-context";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "./ui";

/**
 * The maintenance on/off switch. Turning it ON takes the public site offline, so it asks first;
 * turning it OFF is immediate. `nav` is the compact sidebar version (dark background).
 */
export function MaintenanceSwitch({
  variant = "page",
  collapsed = false,
  message,
}: {
  variant?: "page" | "nav";
  collapsed?: boolean;
  /** Message to publish together with the switch (page variant keeps unsaved edits). */
  message?: string;
}) {
  const { state, saving, save } = useMaintenance();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function apply(enabled: boolean) {
    setError(null);
    setConfirming(false);
    const result = await save({ enabled, message: message ?? state.message });
    if (!result.ok) setError(result.error);
  }

  const onClick = () => (state.enabled ? apply(false) : setConfirming(true));

  const track = (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-150",
        state.enabled ? "bg-amber-400" : variant === "nav" ? "bg-white/25" : "bg-admin-line",
      )}
    >
      <span className={cn("absolute left-0.5 size-5 rounded-full bg-white shadow transition-transform duration-150 motion-reduce:transition-none", state.enabled && "translate-x-5")} />
    </span>
  );

  if (variant === "nav") {
    return (
      <div>
        <button
          type="button"
          role="switch"
          aria-checked={state.enabled}
          aria-label="Modo mantenimiento"
          title={state.enabled ? "Mantenimiento activo: apagar" : "Activar modo mantenimiento"}
          disabled={saving}
          onClick={onClick}
          className={cn(
            "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-body transition-colors duration-150 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:bg-white/15 disabled:opacity-60",
            state.enabled ? "text-amber-200" : "text-white/85",
            collapsed && "lg:justify-center",
          )}
        >
          {collapsed ? (
            <span className="relative">
              <Wrench className="size-5" strokeWidth={1.75} aria-hidden />
              {state.enabled ? <span className="absolute -right-1 -top-1 size-2 rounded-full bg-amber-400" aria-hidden /> : null}
            </span>
          ) : (
            <>
              <Wrench className="size-5 shrink-0" strokeWidth={1.75} aria-hidden />
              <span className="flex-1 text-left">Mantenimiento</span>
              {track}
            </>
          )}
        </button>
        {confirming ? (
          <div role="alertdialog" aria-label="Confirmar modo mantenimiento" className="mx-1 mt-1 space-y-2 rounded-lg bg-white/10 p-3 text-footnote text-white">
            <p>El sitio dejará de ser visible para los visitantes.</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => apply(true)} className="min-h-11 flex-1 rounded-lg bg-amber-400 px-3 text-slate-900 focus-visible:outline-2 focus-visible:outline-white">Activar</button>
              <button type="button" onClick={() => setConfirming(false)} className="min-h-11 flex-1 rounded-lg border border-white/30 px-3 focus-visible:outline-2 focus-visible:outline-white">Cancelar</button>
            </div>
          </div>
        ) : null}
        {error ? <p role="alert" className="px-3 pt-1 text-footnote text-red-300">{error}</p> : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        role="switch"
        aria-checked={state.enabled}
        aria-label="Modo mantenimiento"
        disabled={saving}
        onClick={onClick}
        className="flex min-h-11 items-center gap-3 rounded-xl border border-admin-line px-4 text-sm transition-colors hover:bg-admin-line/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-accent disabled:opacity-60"
      >
        {state.enabled ? "Activo" : "Apagado"}
        {track}
      </button>
      {error ? <p role="alert" className="text-sm text-admin-bad">{error}</p> : null}
      <ConfirmDialog
        open={confirming}
        title="¿Activar el modo mantenimiento?"
        body="Los visitantes verán la página de mantenimiento en lugar del sitio hasta que lo apagues. Tu sesión del panel sigue funcionando."
        confirmLabel="Activar"
        onConfirm={() => apply(true)}
        onClose={() => setConfirming(false)}
      />
    </div>
  );
}
