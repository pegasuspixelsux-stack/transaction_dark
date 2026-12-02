"use client";

import { useEffect } from "react";

/** Flags the site header with data-scrolled="true" once the page has moved, so CSS can blur it to white. */
export function HeaderScrollState() {
  useEffect(() => {
    const header = document.getElementById("site-header");
    if (!header) return;
    const sync = () => header.setAttribute("data-scrolled", String(window.scrollY > 8));
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);
  return null;
}
