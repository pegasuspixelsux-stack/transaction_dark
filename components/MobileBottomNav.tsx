"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { House, LayoutGrid, Mail, MapPin, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { label: "Inicio", href: "/", icon: House, match: (p: string) => p === "/" },
  { label: "Zonas", href: "/#zonas", icon: MapPin, match: () => false },
  { label: "Propiedades", href: "/propiedades", icon: LayoutGrid, match: (p: string) => p.startsWith("/propiedades") },
  { label: "Contacto", href: "/#contacto", icon: Mail, match: () => false },
];

const itemClass =
  "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[0.625rem] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-400";

/**
 * Floating pill stuck to the bottom of the screen, with a button for each section. Mobile only.
 * The last button opens the AGENTE assistant; it appears only on pages where the assistant is mounted.
 */
export function MobileBottomNav() {
  const pathname = usePathname();
  const [agent, setAgent] = useState(false);

  useEffect(() => {
    const sync = () => setAgent(document.body.dataset.agente === "1");
    sync();
    window.addEventListener("agente:ready", sync);
    window.addEventListener("agente:gone", sync);
    return () => {
      window.removeEventListener("agente:ready", sync);
      window.removeEventListener("agente:gone", sync);
    };
  }, []);

  return (
    <nav
      aria-label="Navegación principal"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] transform-gpu will-change-transform [backface-visibility:hidden] px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden"
    >
      <ul className="pointer-events-auto mx-auto grid max-w-md auto-cols-fr grid-flow-col gap-1 rounded-full border border-hairline bg-surface/85 p-1.5 shadow-lg shadow-slate-900/15 backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/85">
        {ITEMS.map(({ label, href, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={label}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  itemClass,
                  active
                    ? "bg-sky-400 text-slate-950"
                    : "text-ink-muted hover:bg-surface-raised hover:text-ink active:bg-surface-raised",
                )}
              >
                <Icon className="size-5" strokeWidth={1.5} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
        {agent ? (
          <li>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("agente:open"))}
              aria-label="Abrir el asistente AGENTE"
              className={cn(itemClass, "w-full text-ink-muted hover:bg-surface-raised hover:text-ink active:bg-surface-raised")}
            >
              <MessageCircle className="size-5" strokeWidth={1.5} aria-hidden />
              Agente
            </button>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
