/** A zone name, managed in the admin "Zonas" page (see lib/zones.ts). */
export type PropertyZone = string;

/** A property type id, managed in the admin "Tipos" page (see lib/property-types.ts). */
export type PropertyType = string;

export interface Property {
  id: string;
  title: string;
  zone: PropertyZone;
  /** City of the zone (from the Zonas page), for the listing eyebrow. */
  city?: string;
  /** Free-text address line, e.g. "Punta del Este, Maldonado". */
  location?: string;
  price: number; // USD, whole dollars
  /** Shown instead of the price when set, e.g. "A consultar". */
  priceText?: string;
  bedrooms: number;
  bathrooms?: number;
  area?: number; // m²
  yearBuilt?: number;
  /** Cadastral parcel number (padrón). */
  padron?: string;
  /** Street frontage in metres (medida del frente). */
  frontage?: number;
  /** Monthly common expenses (gastos comunes). */
  commonExpenses?: number;
  /** Yearly property taxes. */
  annualTaxes?: number;
  type: PropertyType;
  imageUrl: string;
  images?: string[]; // Array of image URLs for slideshow
  /** Per-image focal point and device visibility, keyed by image URL. */
  imageMeta?: import("@/lib/image-meta").ImageMetaMap;
  description?: string;
  features?: string[];
  amenities?: string[];
  /** Shown in "Propiedades destacadas" (max 5 across the catalog). */
  featured?: boolean;
  /** Shown in the homepage hero slideshow (max 5 across the catalog). */
  hero?: boolean;
}
