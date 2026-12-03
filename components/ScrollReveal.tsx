"use client";

import { useEffect } from "react";

/**
 * Slides every `[data-reveal]` element up from the bottom as it scrolls into view.
 * The HTML is rendered fully visible; elements below the fold are hidden only after hydration,
 * and nothing runs when the visitor prefers reduced motion.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight * 0.9,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.removeAttribute("data-reveal-hidden");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08 },
    );
    for (const el of targets) {
      el.setAttribute("data-reveal-hidden", "");
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return null;
}
