"use client";

import { coverVariants, viewVars } from "@/lib/image-meta";
import Image from "next/image";
import type { Property } from "@/types/property";

/** Controlled: the parent owns the active index so the image, text and dots always agree. */
export function HeroSlideshow({ properties, active }: { properties: Property[]; active: number }) {
  const current = properties[active] ?? properties[0];

  return (
    <>
      {/* Preload every slide so advancing never flashes. */}
      {properties.map((p) => (
        <link key={p.id} rel="preload" as="image" href={p.imageUrl} />
      ))}

      {coverVariants(current.imageUrl, current.images, current.imageMeta).map(({ url, views }) => (
        <Image
          key={`${current.id}-${url}`}
          src={url}
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className={"view-img object-cover motion-safe:animate-[heroSlide_1400ms_ease-out]"}
          style={viewVars(current.imageMeta?.[url], views)}
        />
      ))}

    </>
  );
}
