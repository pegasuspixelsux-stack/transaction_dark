"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { HeroSlideshow } from "@/components/HeroSlideshow";
import { Trident } from "@/components/Trident";
import { WatermarkIcon } from "@/components/WatermarkIcon";
import { displayPrice } from "@/lib/properties";
import { zonePlace } from "@/lib/zones";
import type { Property } from "@/types/property";

const textShadow = "[text-shadow:0_1px_3px_rgba(0,0,0,0.55),0_2px_14px_rgba(0,0,0,0.5)]";

export function TransactionHero({ properties: HERO_PROPERTIES }: { properties: Property[] }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const count = HERO_PROPERTIES.length;

  // Auto-advance; restarts whenever the visitor picks a slide so it never jumps right after a click.
  useEffect(() => {
    if (count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActiveSlide((i) => (i + 1) % count), 7000);
    return () => window.clearInterval(id);
  }, [count, activeSlide]);

  const current = HERO_PROPERTIES[activeSlide] ?? HERO_PROPERTIES[0];
  // Same eyebrow as the listing cards: "Playa Brava, Punta del Este".
  const tag = current ? zonePlace(current.zone, current.city) : "";

  return (
    <section className="relative flex h-lvh sm:min-h-dvh w-full flex-col overflow-hidden bg-surface dark:bg-zinc-950">
      {HERO_PROPERTIES.length > 0 ? (
        <HeroSlideshow properties={HERO_PROPERTIES} active={activeSlide} />
      ) : null}

      {/* Scrims so the property detail reads over any slide:
          a soft bottom fade + a stronger radial pool anchored bottom-left. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/5 to-transparent"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(120%_95%_at_0%_100%,rgba(0,0,0,0.62),rgba(0,0,0,0.18)_38%,transparent_70%)]"
      />

      {/* Mobile: soft top fade behind the transparent nav / iPhone status bar. */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[calc(10rem+env(safe-area-inset-top))] bg-gradient-to-b from-white/85 via-white/35 via-50% to-transparent md:hidden"
      />

      {/* Mobile: dark scrim behind the property text. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-[10dvh] h-[calc(5dvh+15rem)] bg-gradient-to-t from-black/60 via-black/30 via-50% to-transparent md:hidden"
      />

      {/* Mobile: white fade under the text that melts into the Nosotros intro below. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[calc(15dvh+1rem)] bg-gradient-to-t from-surface via-surface/70 via-45% to-transparent dark:from-zinc-950 dark:via-zinc-950/70 md:hidden"
      />

      {/* Desktop: darker black bottom that fades to fully transparent halfway up. */}
      <div
        aria-hidden
        className="absolute inset-0 hidden bg-gradient-to-t from-black/45 via-black/15 via-20% to-transparent to-50% md:block"
      />

      {/* Whole slide links to the active property's page. */}
      {current ? (
        <Link
          href={`/propiedades/${current.id}`}
          aria-label={`Ver ${current.title}`}
          className="absolute inset-0 z-[5] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
        />
      ) : null}

      {/* Centered watermark. */}
      <div className="pointer-events-none absolute inset-0 z-10 flex select-none flex-col items-center justify-center">
        <WatermarkIcon />
      </div>

      {/* Property info lower left corner. */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 text-white">
        <div className="container-page !px-6 pb-[calc(2rem+15dvh)] pt-4 sm:pb-8">
          {current ? (
            <div key={current.id}>
              <p className={`mb-2 text-xl md:hidden ${textShadow}`}>{displayPrice(current)}</p>
              <p className={`text-xs uppercase tracking-luxury text-white/80 ${textShadow}`}>
                Ref. {current.id} · {tag}
              </p>
              <div className="mt-2 md:flex md:items-baseline md:justify-between md:gap-8">
                <h3 className={`font-display text-3xl font-semibold tracking-tight sm:text-4xl md:max-w-[70%] ${textShadow}`}>
                  <Link
                    href={`/propiedades/${current.id}`}
                    className="pointer-events-auto focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-white"
                  >
                    {current.title}
                  </Link>
                </h3>
                <p className={`hidden shrink-0 text-xl md:mr-[10%] md:block ${textShadow}`}>
                  {displayPrice(current)}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Dots navigation lower right corner. */}
      <div className="absolute bottom-0 right-0 z-10 flex gap-2 p-6 pb-[calc(1.5rem+15dvh)] sm:pb-6">
        {HERO_PROPERTIES.map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveSlide(index)}
            aria-label={`Slide ${index + 1}`}
            className={`h-2 w-2 rounded-full transition-all ${
              activeSlide === index
                ? "w-6 bg-white"
                : "bg-white/50 hover:bg-white/75"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
