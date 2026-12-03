"use client";

import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { useMaintenance } from "@/lib/admin/maintenance-context";
import { MAX_MAINTENANCE_MESSAGE } from "@/lib/maintenance";
import { MaintenanceScreen } from "@/components/MaintenanceScreen";
import { Badge, Button, EmptyState, Field, GlassCard, PageHeader, Spinner, inputClass } from "@/components/admin/ui";
import { MaintenanceSwitch } from "@/components/admin/MaintenanceSwitch";

export function MaintenanceManager({ brand }: { brand: { name: string; logoUrl: string } }) {
  const { status, state, saving, save } = useMaintenance();
  // The draft starts as the saved message and follows it until the admin edits.
  const [draft, setDraft] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const message = draft ?? state.message;

  if (status === "loading") return <Spinner label="Cargando" />;
  if (status === "forbidden") {
    return <EmptyState title="Sin acceso" body="Solo administradores pueden activar el modo mantenimiento." />;
  }
  if (status === "error") {
    return <EmptyState title="No pudimos cargar el estado" body="Recargá la página para intentar de nuevo." />;
  }

  async function onSave(e: FormEvent) {
    e.preventDefault();
    const result = await save({ enabled: state.enabled, message });
    setFeedback(result.ok ? { ok: true, text: "Mensaje guardado." } : { ok: false, text: result.error });
    if (result.ok) setDraft(null);
  }

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Sitio público" title="Mantenimiento" />

      <GlassCard className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="flex items-center gap-2 text-headline text-admin-ink">
            Modo mantenimiento <Badge tone={state.enabled ? "warn" : "ok"}>{state.enabled ? "Activo" : "Apagado"}</Badge>
          </p>
          <p className="mt-1 max-w-prose text-callout text-admin-muted">
            Mostrá una página de aviso a los visitantes mientras trabajás en el sitio. {state.enabled
              ? "Los visitantes ven la página de mantenimiento. Vos ves el sitio normal con un aviso."
              : "El sitio está visible para todos."}
          </p>
          {state.updatedAt ? (
            <p className="mt-1 text-footnote text-admin-muted">
              Último cambio: {new Date(state.updatedAt).toLocaleString("es-UY")}{state.updatedBy ? ` · ${state.updatedBy}` : ""}
            </p>
          ) : null}
        </div>
        <MaintenanceSwitch message={message} />
      </GlassCard>

      <form onSubmit={onSave} className="space-y-4">
        <Field label="Mensaje para los visitantes" hint={`${message.length}/${MAX_MAINTENANCE_MESSAGE}`}>
          {({ id }) => (
            <textarea
              id={id}
              rows={3}
              maxLength={MAX_MAINTENANCE_MESSAGE}
              value={message}
              onChange={(e) => {
                setDraft(e.target.value);
                setFeedback(null);
              }}
              className={`${inputClass} py-3`}
            />
          )}
        </Field>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" variant="primary" disabled={saving || draft === null}>
            <Save className="size-4" aria-hidden /> {saving ? "Guardando…" : "Guardar mensaje"}
          </Button>
          {feedback ? (
            <p role={feedback.ok ? "status" : "alert"} className={`text-sm ${feedback.ok ? "text-admin-muted" : "text-admin-bad"}`}>
              {feedback.text}
            </p>
          ) : null}
        </div>
      </form>

      <section aria-label="Vista previa de la página de mantenimiento">
        <p className="mb-2 text-footnote font-medium text-admin-ink">Vista previa</p>
        <div className="overflow-hidden rounded-xl border border-admin-line">
          <MaintenanceScreen name={brand.name} logoUrl={brand.logoUrl} message={message} contained />
        </div>
      </section>
    </div>
  );
}
