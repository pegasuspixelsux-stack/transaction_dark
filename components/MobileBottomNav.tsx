"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, LayoutGrid, Mail, Star, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { label: "Inicio", href: "/", icon: House, match: (p: string) => p === "/" },
  { label: "Destacados", href: "/#destacados", icon: Star, match: () => false },
  { label: "Propiedades", href: "/propiedades", icon: LayoutGrid, match: (p: string) => p.startsWith("/propiedades") },
  { label: "Nosotros", href: "/#quienes-somos", icon: Users, match: () => false },
  { label: "Contacto", href: "/#contacto", icon: Mail, match: () => false },
];

const itemClass =
  "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[0.6875rem] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand";

/**
 * Floating pill stuck to the bottom of the screen, with a button for each section. Mobile only.
 */
export function MobileBottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navegación principal"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] transform-gpu will-change-transform px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:hidden"
    >
      <ul className="pointer-events-auto mx-auto grid max-w-md auto-cols-fr grid-flow-col gap-1 rounded-full border border-hairline bg-surface-raised/90 p-1.5 shadow-lg shadow-slate-900/15 backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/85">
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
                    ? "bg-blue-900 text-white dark:bg-blue-700"
                    : "text-ink-muted hover:bg-hairline hover:text-ink active:bg-hairline",
                )}
              >
                <Icon className="size-5" strokeWidth={1.5} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
