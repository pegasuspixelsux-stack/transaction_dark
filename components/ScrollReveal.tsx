"use client";

import { useEffect } from "react";

const DISTANCE_REM = 2.5;

/**
 * Slides every `[data-reveal]` element up from the bottom in step with the scroll: progress runs
 * from 0 when its top edge enters the bottom of the screen to 1 once it reaches 55% of the height.
 * Elements already on screen at load stay put, the HTML is fully visible until hydration, and
 * nothing runs when the visitor prefers reduced motion.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]")).filter(
      (el) => el.getBoundingClientRect().top >= window.innerHeight,
    );
    if (targets.length === 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const el of targets) {
        // Measure from the layout position: the element's own transform is removed first by design,
        // so use the parent-relative top plus the current offset to avoid feedback.
        const top = el.getBoundingClientRect().top - (el.dataset.offset ? Number(el.dataset.offset) : 0);
        const p = Math.min(1, Math.max(0, (vh - top) / (vh * 0.45)));
        const offset = (1 - p) * DISTANCE_REM * 16;
        el.dataset.offset = String(offset);
        el.style.opacity = String(p);
        el.style.transform = p >= 1 ? "" : `translateY(${offset}px)`;
        if (p >= 1) el.style.opacity = "";
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      for (const el of targets) {
        el.style.opacity = "";
        el.style.transform = "";
        delete el.dataset.offset;
      }
    };
  }, []);

  return null;
}
