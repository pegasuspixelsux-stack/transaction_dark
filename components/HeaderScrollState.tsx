"use client";

import { useEffect, useRef } from "react";

/** Marks the enclosing <header> with `data-scrolled` once the page has scrolled, so CSS can blur it. */
export function HeaderScrollState() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const header = ref.current?.closest("header");
    if (!header) return;
    const update = () => header.toggleAttribute("data-scrolled", window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return <span ref={ref} hidden />;
}
