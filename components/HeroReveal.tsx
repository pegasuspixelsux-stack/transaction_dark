"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Set by the property slideshow once its first photo has finished loading. */
export const HERO_LOADED_EVENT = "property-hero:loaded";
export const HERO_LOADED_FLAG = "__propertyHeroLoaded";

/**
 * Wraps the property info section. It waits (hidden, nudged down) until the hero photo has
 * loaded, then slides up into place. Falls back after a few seconds so content never stays
 * hidden, and shows immediately for visitors who prefer reduced motion.
 */
export function HeroReveal({ className = "", children }: { className?: string; children: ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const show = () => setReady(true);
    if (
      (window as unknown as Record<string, unknown>)[HERO_LOADED_FLAG] ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      show();
      return;
    }
    window.addEventListener(HERO_LOADED_EVENT, show);
    const fallback = window.setTimeout(show, 4000);
    return () => {
      window.removeEventListener(HERO_LOADED_EVENT, show);
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <section
      className={`${className} transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
        ready ? "translate-y-0 opacity-100" : "translate-y-24 opacity-0"
      }`}
    >
      {children}
    </section>
  );
}
