"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X, MessageCircle } from "lucide-react";

type Phase = "options" | "form" | "done";
type AnswerKey =
  | "intent"
  | "asset"
  | "zone"
  | "timeline"
  | "budget"
  | "payment"
  | "tradeIn"
  | "beds"
  | "baths"
  | "preference";

const OPTION_STEPS: { key: AnswerKey; kicker: string; q: string; options: string[] }[] = [
  {
    key: "intent",
    kicker: "Intención",
    q: "¿Qué te trae por aquí hoy?",
    options: ["Inversión patrimonial", "Residencia permanente", "Casa vacacional"],
  },
  {
    key: "asset",
    kicker: "Tipo",
    q: "¿Qué tipo de propiedad buscás?",
    options: ["Residencia / Casa", "Finca en chacra", "Penthouse / Apartamento"],
  },
  {
    key: "zone",
    kicker: "Zona",
    q: "¿Qué zona de la costa uruguaya preferís?",
    options: ["José Ignacio", "Manantiales", "La Barra", "Península", "Mansa"],
  },
  {
    key: "timeline",
    kicker: "Horizonte",
    q: "¿Cuál es su horizonte de compra?",
    options: ["Inmediata / Ahora", "En 6 meses", "En 1 año", "Explorando opciones"],
  },
  {
    key: "budget",
    kicker: "Inversión",
    q: "¿Cuál es el rango de inversión estimado?",
    options: [
      "USD 1M — 3M",
      "USD 3M — 6M",
      "USD 6M — 10M+",
      "Consultar off-market",
    ],
  },
  {
    key: "beds",
    kicker: "Configuración deseada",
    q: "¿Cuántos dormitorios?",
    options: ["3 Dormitorios", "4 Dormitorios", "5+ Dormitorios", "Indiferente"],
  },
  {
    key: "baths",
    kicker: "Configuración deseada",
    q: "¿Cuántos baños?",
    options: ["3+ Baños", "5+ Baños", "Indiferente"],
  },
  {
    key: "preference",
    kicker: "Requisitos particulares",
    q: "¿Qué es lo que no puede faltar?",
    options: [
      "Acceso directo / Vista al mar",
      "Privacidad absoluta / Chacra",
      "Seguridad privada 24/7",
      "Arquitectura de autor",
    ],
  },
];

/** Questions for a visitor already looking at one property: the property answers type, zone and size. */
const PROPERTY_STEPS: typeof OPTION_STEPS = [
  OPTION_STEPS[0],
  OPTION_STEPS[3],
  {
    key: "budget",
    kicker: "Inversión",
    q: "¿Cuál es tu presupuesto estimado?",
    options: ["Hasta USD 500K", "USD 500K — 1M", "USD 1M — 3M", "Más de USD 3M"],
  },
  {
    key: "payment",
    kicker: "Forma de pago",
    q: "¿Cómo pensás realizar el pago?",
    options: ["Fondos propios", "Crédito hipotecario", "Combinación", "Aún no lo definí"],
  },
  {
    key: "tradeIn",
    kicker: "Permuta",
    q: "¿Tenés un inmueble o vehículo para entregar como parte de pago?",
    options: ["Sí, un inmueble", "Sí, un vehículo", "Inmueble y vehículo", "No"],
  },
];

const BEST_TIMES = ["Mañana", "Mediodía", "Tarde", "Noche"];
const SEEN_KEY = "agente-concierge-seen";
const DEFAULT_WHATSAPP = "59842771234";

const fieldClass =
  "w-full border border-white/15 bg-white/[0.04] px-3 py-2.5 text-sm text-[#f5f5f0] outline-none transition-colors placeholder:text-white/40 focus-visible:border-white/50";
const labelClass = "text-[0.7rem] uppercase tracking-[0.18em] text-white/50";
const backClass =
  "text-[0.7rem] uppercase tracking-[0.18em] text-white/45 transition-colors hover:text-white/80";

export function AGenteConcierge({
  whatsapp = DEFAULT_WHATSAPP,
  property,
}: {
  whatsapp?: string;
  /** Set on a property page: asks the pre-qualification questions and ties the lead to that property. */
  property?: { id: string; title: string };
}) {
  const steps = useMemo(() => (property ? PROPERTY_STEPS : OPTION_STEPS), [property]);
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("options");
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Partial<Record<AnswerKey, string>>>({});
  const [form, setForm] = useState({ name: "", phone: "", bestTime: BEST_TIMES[0], website: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The mobile bottom nav hosts the AGENTE button: tell it we are mounted and let it open the panel.
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("agente:open", onOpen);
    document.body.dataset.agente = "1";
    window.dispatchEvent(new Event("agente:ready"));
    return () => {
      window.removeEventListener("agente:open", onOpen);
      delete document.body.dataset.agente;
      window.dispatchEvent(new Event("agente:gone"));
    };
  }, []);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.localStorage.getItem(SEEN_KEY) === "1";
    } catch {
      /* storage unavailable */
    }
    if (seen) return;
    const t = window.setTimeout(() => setOpen(true), 1500);
    return () => window.clearTimeout(t);
  }, []);

  function dismiss() {
    setOpen(false);
    try {
      window.localStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* ignore */
    }
  }

  const current = steps[stepIdx];
  const total = steps.length;

  function pick(value: string) {
    setAnswers((a) => ({ ...a, [current.key]: value }));
    if (stepIdx < total - 1) setStepIdx(stepIdx + 1);
    else setPhase("form");
  }

  function back() {
    if (phase === "form") {
      setPhase("options");
      setStepIdx(total - 1);
    } else if (stepIdx > 0) {
      setStepIdx(stepIdx - 1);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...answers,
          ...form,
          ...(property ? { propertyId: property.id, propertyTitle: property.title } : {}),
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "No pudimos registrar tu consulta.");
      }
      setPhase("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Algo salió mal.");
    } finally {
      setSubmitting(false);
    }
  }

  const waMessage = property
    ? [
        `Hola, soy ${form.name || "—"}.`,
        `Me interesa la propiedad «${property.title}» (Ref. ${property.id}).`,
        `Horizonte de compra: ${answers.timeline ?? "—"}. Presupuesto: ${answers.budget ?? "—"}.`,
        `Forma de pago: ${answers.payment ?? "—"}. Permuta: ${answers.tradeIn ?? "—"}.`,
        `Mi teléfono es ${form.phone || "—"}; prefiero que me contacten en el horario de ${form.bestTime}.`,
      ].join(" ")
    : [
    `Hola, soy ${form.name || "—"}.`,
    `Busco ${answers.asset ?? "una propiedad"} para ${answers.intent ?? "—"} en ${answers.zone ?? "—"}.`,
    `Horizonte de compra: ${answers.timeline ?? "—"}. Rango de inversión: ${answers.budget ?? "—"}.`,
    `Configuración: ${answers.beds ?? "—"} / ${answers.baths ?? "—"}.`,
    `Requisito clave: ${answers.preference ?? "—"}.`,
    `Mi teléfono es ${form.phone || "—"}; prefiero que me contacten en el horario de ${form.bestTime}.`,
  ].join(" ");
  const waHref = `https://wa.me/${whatsapp}?text=${encodeURIComponent(waMessage)}`;

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="trigger"
            type="button"
            onClick={() => setOpen(true)}
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            className="fixed bottom-28 right-4 sm:bottom-6 sm:right-6 z-50 flex items-center justify-center gap-2.5 bg-[#0d0d0d] px-5 py-3.5 max-sm:size-14 max-sm:rounded-full max-sm:bg-blue-950 max-sm:p-0 max-sm:hover:bg-blue-900 dark:max-sm:bg-blue-800 dark:max-sm:hover:bg-blue-700 text-[#f5f5f0] shadow-[0_10px_40px_rgba(0,0,0,0.28)] transition-colors hover:bg-[#161616] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink"
            aria-label="Abrir el asistente AGENTE"
          >
            <MessageCircle className="size-4 text-sky-400 max-sm:size-6 max-sm:text-white" />
            <span className="text-[0.7rem] uppercase tracking-[0.24em] max-sm:hidden">AGENTE</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            role="dialog"
            aria-label="Asistente AGENTE"
            className="fixed bottom-32 right-6 sm:bottom-6 z-50 flex w-[calc(100vw-3rem)] max-w-sm origin-bottom-right flex-col border border-white/10 bg-[#0b0b0b] text-[#f5f5f0] shadow-[0_20px_70px_rgba(0,0,0,0.4)]"
          >
            <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <MessageCircle className="size-4 text-sky-400" />
                <span className="text-[0.7rem] uppercase tracking-[0.26em] text-white/70">
                  AGENTE
                </span>
              </div>
              <button
                type="button"
                onClick={dismiss}
                aria-label="Cerrar"
                className="-m-2 p-2 text-white/50 transition-colors hover:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white/60"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </header>

            <div className="max-h-[62vh] overflow-y-auto px-5 py-5">
              {phase === "options" && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-1">
                    {steps.map((_, i) => (
                      <span
                        key={i}
                        className={`h-1 flex-1 ${i <= stepIdx ? "bg-sky-400" : "bg-white/15"}`}
                      />
                    ))}
                  </div>
                  <p className="text-[0.65rem] uppercase tracking-[0.18em] text-white/40">
                    {current.kicker} · {stepIdx + 1} / {total}
                  </p>
                  <p className="font-display text-lg leading-snug tracking-tight">
                    {current.q}
                  </p>
                  <div className="flex flex-col gap-2.5">
                    {current.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => pick(opt)}
                        className="border border-white/15 px-4 py-3 text-left text-sm transition-colors hover:border-white/45 hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white/60"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {stepIdx > 0 && (
                    <button type="button" onClick={back} className={`self-start ${backClass}`}>
                      ← Volver
                    </button>
                  )}
                </div>
              )}

              {phase === "form" && (
                <form onSubmit={submit} className="relative flex flex-col gap-4">
                  <input
                    type="text"
                    name="website"
                    value={form.website}
                    onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="absolute -left-[9999px] h-0 w-0 opacity-0"
                  />
                  <p className="font-display text-lg leading-snug tracking-tight">
                    Un asesor privado te contacta
                  </p>
                  <label className="flex flex-col gap-1.5">
                    <span className={labelClass}>Nombre</span>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      autoComplete="name"
                      className={fieldClass}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className={labelClass}>WhatsApp / Teléfono</span>
                    <input
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                      autoComplete="tel"
                      className={fieldClass}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className={labelClass}>Mejor horario para contactarte</span>
                    <select
                      value={form.bestTime}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, bestTime: e.target.value }))
                      }
                      className={fieldClass}
                    >
                      {BEST_TIMES.map((t) => (
                        <option key={t} value={t} className="bg-[#0b0b0b]">
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>

                  {error && <p className="text-xs text-red-400">{error}</p>}

                  <div className="flex items-center gap-4 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-11 flex-1 items-center justify-center border border-white/50 px-6 text-[0.7rem] uppercase tracking-[0.2em] transition-colors hover:bg-[#f5f5f0] hover:text-[#0b0b0b] disabled:opacity-50 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white/60"
                    >
                      {submitting ? "Enviando…" : "Enviar"}
                    </button>
                    <button type="button" onClick={back} className={backClass}>
                      ← Volver
                    </button>
                  </div>
                </form>
              )}

              {phase === "done" && (
                <div className="flex flex-col gap-4">
                  <MessageCircle className="size-6 text-sky-400" />
                  <p className="font-display text-lg leading-snug tracking-tight">
                    Gracias, {form.name.split(" ")[0] || "hola"}.
                  </p>
                  <p className="text-sm leading-relaxed text-white/70">
                    Hemos registrado sus preferencias. Un asesor privado de Transaction
                    curará una selección a su medida —&nbsp;incluyendo propiedades
                    que rara vez llegan a publicarse&nbsp;— y se pondrá en contacto
                    con usted a primera hora.
                  </p>

                  <div className="flex flex-col gap-2 pt-1">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center justify-center bg-[#f5f5f0] px-6 text-[0.7rem] uppercase tracking-[0.2em] text-[#0b0b0b] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-white/60"
                    >
                      Continuar por WhatsApp
                    </a>
                    <p className="text-[0.7rem] leading-relaxed text-white/40">
                      Si escribe fuera de horario, le respondemos a primera hora del
                      día siguiente.
                    </p>
                  </div>

                  <p className="border-t border-white/10 pt-4 text-xs leading-relaxed text-white/50">
                    Su dossier queda en manos de un asesor dedicado, que revisará
                    cada criterio y le acercará una cartera pensada exclusivamente
                    para usted.
                  </p>

                  <button
                    type="button"
                    onClick={dismiss}
                    className={`self-start ${backClass}`}
                  >
                    Cerrar
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
