import type { PropertyType, PropertyZone } from "@/types/property";

/** `superadmin` is hardcoded server-side (env credentials) and never stored in the users table. */
export type Role = "superadmin" | "admin" | "manager" | "agent";
export type StoredRole = Exclude<Role, "superadmin">;

/** A signed-in staff member (Firebase account) or the env-defined super admin. */
export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  active: boolean;
  lastLogin: string | null; // ISO
}

/** One problem found while importing a spreadsheet. */
export interface ImportRowError {
  /** Spreadsheet row number (the header is row 1). */
  row: number;
  title: string;
  error: string;
}

/** Result of previewing or committing an Excel import. */
export interface PropertyImportSummary {
  created: number;
  updated: number;
  errors: ImportRowError[];
  saved: boolean;
}

export type ListingType = "sale" | "rent";
export type Currency = "USD" | "UYU" | "EUR";
export type PublishStatus = "draft" | "published";

export interface AdminProperty {
  id: string;
  /** Set on properties synced from the Tera CRM (see lib/tera.ts). Manual properties have none. */
  tera?: { id: string; stamp: string; active: boolean };
  title: string;
  listingType: ListingType;
  price: number;
  /** Shown instead of the price when set, e.g. "A consultar" (price may then be 0). */
  priceText?: string;
  currency: Currency;
  location: string;
  bedrooms: number;
  bathrooms: number;
  areaM2: number;
  features: string[];
  imageUrl: string;
  description: string;
  status: PublishStatus;
  assignedAgentId: string | null;
  updatedAt: string; // ISO
  /** Public-site fields. Optional so older records keep working. */
  zone?: PropertyZone;
  propertyType?: PropertyType;
  images?: string[];
  /** Per-image focal point and device visibility, keyed by image URL. */
  imageMeta?: import("@/lib/image-meta").ImageMetaMap;
  yearBuilt?: number;
  /** Agency listing / reference number shown to staff (N.º de referencia). Unique when set. */
  listingNumber?: string;
  /** Cadastral parcel number (padrón). */
  padron?: string;
  /** Street frontage in metres (medida del frente). */
  frontage?: number;
  /** Monthly common expenses, in the property currency. */
  commonExpenses?: number;
  /** Yearly property taxes (e.g. contribución inmobiliaria), in the property currency. */
  annualTaxes?: number;
  amenities?: string[];
  /** "Propiedades destacadas" on the homepage (max 5). */
  featured?: boolean;
  /** Homepage hero slideshow (max 5). */
  hero?: boolean;
}

export const LEAD_STAGES = ["new", "contacted", "negotiation", "won", "closed"] as const;
export type LeadStage = (typeof LEAD_STAGES)[number];
export type LeadOutcome = "won" | "lost";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  propertyId: string | null;
  propertyTitle: string;
  assignedAgentId: string | null;
  stage: LeadStage;
  /** Only meaningful when `stage === "closed"`. */
  outcome: LeadOutcome | null;
  source: string;
  createdAt: string; // ISO
  /** What the visitor said they want (from the form). */
  intent?: string;
  message?: string;
  /** Finished the concierge questions (intent, timeframe, budget): a pre-qualified lead. */
  qualified?: boolean;
  /** Buying-intent score from the concierge answers; casual browsing is "baja". */
  priority?: "alta" | "media" | "baja";
}


