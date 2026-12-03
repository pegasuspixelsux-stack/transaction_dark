/**
 * Mapping from the Tera CRM feed (GET tera.uy/apibot/publicacionesTotal) to our catalog.
 * Pure (no fs / env / network) so it can be unit-checked against a real feed sample.
 */
import type { AdminProperty, Currency } from "@/types/admin";

/** Bump when the mapping changes so already-synced properties are refreshed on the next run. */
export const TERA_MAP_VERSION = "v1";

type Raw = Record<string, unknown>;
const obj = (v: unknown): Raw => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Raw) : {});
const text = (v: unknown) => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");
const num = (v: unknown) => {
  const n = Number(text(v).replace(/[^\d.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const flag = (v: unknown) => v === 1 || v === "1" || v === true;
export const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const list = (v: unknown) => [...new Set(text(v).split(";").map((s) => s.trim()).filter(Boolean))];

export interface TeraContext {
  zones: readonly string[];
  types: readonly { id: string; label: string }[];
}

export type TeraMapped =
  | { ok: true; property: Omit<AdminProperty, "updatedAt" | "assignedAgentId" | "featured" | "hero" | "status">; active: boolean; stamp: string; unmatchedZone?: string }
  | { ok: false; id: string; reason: string };

export function mapTeraProperty(raw: unknown, ctx: TeraContext): TeraMapped {
  const p = obj(raw);
  const teraId = text(p.id);
  if (!teraId) return { ok: false, id: "?", reason: "sin id" };

  const type = ctx.types.find((t) => norm(t.label) === norm(text(p.tipo)));
  if (!type) return { ok: false, id: teraId, reason: `tipo «${text(p.tipo)}» no existe en Tipos de propiedad` };

  const loc = obj(p.Ubicacion);
  const car = obj(p.Caracteristicas);
  const venta = obj(p.venta);
  const alq = obj(p.alquiler);
  const sale = flag(p.enVenta);
  const rent = flag(p.enAlquiler);

  // Match one of our zones by city, then neighbourhood. Otherwise keep Tera's own name (it still shows
  // on the card; add it under Zonas in the dashboard to make it filterable).
  const candidates = [text(loc.ciudad), text(loc.barrio), text(loc.departamento)].filter(Boolean);
  const matched = candidates.map((c) => ctx.zones.find((z) => norm(z) === norm(c))).find(Boolean);
  const zone = matched ?? candidates[0] ?? "Maldonado";
  const unmatchedZone = matched ? undefined : zone;

  let price = 0;
  let currency: Currency = "USD";
  if (sale) {
    price = flag(venta.mostrarprecio) ? num(venta.precio) : 0;
  } else if (num(alq.AnualDolares) > 0) {
    price = num(alq.AnualDolares);
  } else if (num(alq.AnualPesos) > 0) {
    price = num(alq.AnualPesos);
    currency = "UYU";
  }

  const area = [car.superficiecubierta, car.superficietotal, car.superficiepropia].map(num).find((n) => n > 0) ?? 0;
  const year = num(car.antiguedad);
  const photos = [...new Set((Array.isArray(p.fotos) ? p.fotos : []).map((f) => text(obj(f).url)).filter((u) => /^https?:\/\//i.test(u)))].slice(0, 20);
  const where = [text(loc.barrio), text(loc.ciudad)].filter(Boolean).join(", ") || text(loc.departamento) || "Maldonado";
  const title = (!sale && text(p.tituloAlquiler)) || text(p.titulo) || `${text(p.tipo)} en ${text(loc.ciudad) || "Punta del Este"}`;
  const active = text(p.estadoProp) === "Activa" && text(p.publicada) === "Si" && (sale || rent);

  return {
    ok: true,
    active,
    stamp: `${text(p.modificado)}|${TERA_MAP_VERSION}`,
    unmatchedZone,
    property: {
      id: `tera-${teraId}`,
      tera: { id: teraId, stamp: `${text(p.modificado)}|${TERA_MAP_VERSION}`, active },
      title: title.slice(0, 120),
      listingType: sale ? "sale" : "rent",
      price,
      priceText: price > 0 ? undefined : "A consultar",
      currency,
      location: where.slice(0, 160),
      bedrooms: Math.round(num(car.totaldormitorios)),
      bathrooms: Math.round(num(car.banos)),
      areaM2: area,
      features: [...list(car.caracteristicas), ...list(car.comodidades)].slice(0, 40),
      amenities: list(car.amenities).slice(0, 40),
      imageUrl: photos[0] ?? "",
      images: photos,
      description: text(p.descripcion).slice(0, 4000),
      zone,
      propertyType: type.id,
      listingNumber: teraId,
      ...(year >= 1500 && year <= 2200 ? { yearBuilt: year } : {}),
    },
  };
}
