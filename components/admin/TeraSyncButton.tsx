"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "./ui";

interface Summary {
  created: number;
  updated: number;
  unchanged: number;
  unpublished: number;
  skipped: { id: string; reason: string }[];
  unmatchedZones: string[];
}

/** Manual "pull from Tera now". The same sync also runs on a schedule. */
export function TeraSyncButton() {
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function run() {
    setRunning(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/tera-sync", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setMessage({ ok: false, text: data.error ?? "No pudimos sincronizar con Tera." });
      const s = data as Summary;
      const extra = [
        s.skipped.length ? `${s.skipped.length} omitidas (${[...new Set(s.skipped.map((k) => k.reason))].join("; ")})` : "",
        s.unmatchedZones.length ? `Zonas sin crear en Zonas: ${s.unmatchedZones.join(", ")}` : "",
      ].filter(Boolean);
      setMessage({
        ok: true,
        text: [`${s.created} nuevas, ${s.updated} actualizadas, ${s.unpublished} despublicadas, ${s.unchanged} sin cambios.`, ...extra].join(" "),
      });
      if (s.created + s.updated + s.unpublished > 0) setTimeout(() => window.location.reload(), 2500);
    } catch {
      setMessage({ ok: false, text: "No pudimos conectar con el servidor." });
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button onClick={run} disabled={running}>
        <RefreshCw className={`size-4 ${running ? "animate-spin motion-reduce:animate-none" : ""}`} aria-hidden /> {running ? "Sincronizando…" : "Sincronizar con Tera"}
      </Button>
      {message ? (
        <p role={message.ok ? "status" : "alert"} className={`max-w-sm text-right text-footnote ${message.ok ? "text-admin-muted" : "text-admin-bad"}`}>
          {message.text}
        </p>
      ) : null}
    </div>
  );
}
