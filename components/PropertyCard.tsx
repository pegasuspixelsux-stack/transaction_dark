import { coverVariants, viewVars } from "@/lib/image-meta";
import Link from "next/link";
import { zonePlace } from "@/lib/zones";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Bath, Bed, ImageOff, Ruler } from "lucide-react";
import type { Property } from "@/types/property";
import { displayPrice } from "@/lib/properties";
import { cn } from "@/lib/utils";

const textShadow = "[text-shadow:0_1px_6px_rgba(0,0,0,0.5)]";

export function PropertyCard({
  property,
  featured = false,
  stacked = false,
}: {
  property: Property;
  /** Featured layout: "Zone, City" sits above the title and the dorms / baños / m² row is omitted. */
  featured?: boolean;
  /**
   * White card with "Zone, City", title, price and arrow below the photo. Use together with `featured`.
   * `true`: square photo (Destacadas). `"grid"`: 4:3 photo (Propiedades list).
   */
  stacked?: boolean | "grid";
}) {
  const { id, title, zone, city, bedrooms, bathrooms, area, imageUrl } = property;

  const metrics = [
    bedrooms > 0 ? { icon: Bed, text: `${bedrooms} ${bedrooms === 1 ? "dorm" : "dorms"}` } : null,
    bathrooms && bathrooms > 0 ? { icon: Bath, text: `${bathrooms} ${bathrooms === 1 ? "baño" : "baños"}` } : null,
    area && area > 0 ? { icon: Ruler, text: `${area.toLocaleString("es-UY")} m²` } : null,
  ].filter((m): m is NonNullable<typeof m> => m !== null);

  // "Playa Brava, Punta del Este": zone plus its city from the Zonas page.
  const tag = zonePlace(zone, city);

  const photo = imageUrl ? (
    coverVariants(imageUrl, property.images, property.imageMeta).map(({ url, views }) => (
      <Image
        key={url}
        src={url}
        alt=""
        fill
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="view-img absolute inset-0 h-full w-full object-cover"
        style={viewVars(property.imageMeta?.[url], views)}
      />
    ))
  ) : (
    <div className="absolute inset-0 flex items-center justify-center gap-2 text-xs uppercase tracking-luxury text-white/70">
      <ImageOff className="size-4" aria-hidden />
      Foto próximamente
    </div>
  );

  const arrow = (
    <ArrowUpRight className="size-5 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none" />
  );

  const badges = (
    <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-6 text-white">
      <p className="rounded-full border border-white/20 bg-neutral-950/40 px-4 py-2 text-base backdrop-blur-md">
        {displayPrice(property)}
      </p>
      <span
        aria-hidden
        className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-neutral-950/40 backdrop-blur-md"
      >
        {arrow}
      </span>
    </div>
  );

  const media = (
    <>
      {photo}
      <div
        aria-hidden
        className={cn(
          "absolute inset-0 bg-gradient-to-t",
          featured
            ? "from-neutral-950/90 via-neutral-950/40 via-20% to-transparent to-40%"
            : "from-neutral-950/80 via-neutral-950/50 to-transparent",
        )}
      />
    </>
  );

  if (stacked) {
    return (
      <Link
        href={`/propiedades/${id}`}
        aria-label={`${title}, ${displayPrice(property)}. Ver ficha completa`}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-hairline bg-white text-ink transition-opacity hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:opacity-90"
      >
        <div
          className={cn(
            "relative overflow-hidden bg-neutral-950 text-white",
            stacked === "grid" ? "aspect-[4/3]" : "aspect-square",
          )}
        >
          {photo}
        </div>
        <div className="flex flex-1 flex-col justify-between gap-4 p-6">
          <div>
            <p className="mb-2 text-xs uppercase tracking-luxury text-ink-muted">{tag}</p>
            <h3 className="font-display text-2xl font-normal tracking-tight">{title}</h3>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-hairline pt-4">
            <p className="text-xl">{displayPrice(property)}</p>
            <span
              aria-hidden
              className="flex size-11 shrink-0 items-center justify-center rounded-full border border-hairline"
            >
              {arrow}
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/propiedades/${id}`}
      aria-label={`${title}, ${displayPrice(property)}. Ver ficha completa`}
      className={cn(
        "group relative block h-[520px] overflow-hidden border border-hairline bg-neutral-950 text-white transition-opacity hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:opacity-90",
        // Featured on mobile: a 4:5 box (height follows the width) instead of the fixed 520px height.
        featured && "rounded-xl max-sm:aspect-[4/5] max-sm:h-auto",
      )}
    >
      {media}

      {!featured ? (
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-6 text-xs uppercase tracking-luxury text-white/80">
          <p className={textShadow}>{tag}</p>
          <p className={`shrink-0 ${textShadow}`}>Ref. {id}</p>
        </div>
      ) : (
        badges
      )}

      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-6">
        <div>
          {featured ? (
            <p className={`mb-2 text-xs uppercase tracking-luxury text-white/80 ${textShadow}`}>
              {tag}
            </p>
          ) : null}
          <h3 className={`font-display text-2xl font-normal tracking-tight ${textShadow}`}>{title}</h3>
        </div>

        {!featured && metrics.length > 0 ? (
          <ul className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/90 ${textShadow}`}>
            {metrics.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="size-4" aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        ) : null}

        <div
          className={cn(
            "flex items-end justify-between gap-3 border-t border-white/25 pt-4",
            featured && "hidden",
          )}
        >
          <p className={`text-xl ${textShadow}`}>{displayPrice(property)}</p>
          <span
            aria-hidden
            className={`flex items-center gap-2 text-xs uppercase tracking-luxury text-white/80 transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transform-none ${textShadow}`}
          >
            Ver ficha completa
            <ArrowRight className="size-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
