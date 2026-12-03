"use client";

import { useRef, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Horizontal scroll-snap row with previous / next buttons (hidden on touch-width screens, where swiping is natural). */
export function ScrollRow({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  };

  const arrow =
    "hidden size-11 items-center justify-center rounded-full border border-hairline bg-surface text-ink transition-colors hover:bg-surface-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:bg-hairline sm:inline-flex dark:border-white/10 dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800";

  return (
    <div>
      <div className="mb-6 hidden justify-end gap-2 sm:flex">
        <button type="button" onClick={() => scrollBy(-1)} aria-label="Anteriores" className={arrow}>
          <ChevronLeft size={20} aria-hidden />
        </button>
        <button type="button" onClick={() => scrollBy(1)} aria-label="Siguientes" className={arrow}>
          <ChevronRight size={20} aria-hidden />
        </button>
      </div>
      <ul
        ref={ref}
        aria-label={label}
        className="-mx-3 flex snap-x snap-mandatory scroll-px-3 gap-4 overflow-x-auto px-3 pb-2 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </ul>
    </div>
  );
}
