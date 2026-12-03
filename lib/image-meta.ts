/** Per-image display settings, keyed by image URL (see `imageMeta` on properties). */
export type ImageDevice = "mobile" | "tablet" | "desktop";

export const IMAGE_DEVICES: readonly ImageDevice[] = ["mobile", "tablet", "desktop"];

export interface ImageMeta {
  /** Focal point as % of the image (0–100). Absent = centred. */
  x?: number;
  y?: number;
  /** Devices the image is shown on. Absent = all of them. */
  devices?: ImageDevice[];
}

export type ImageMetaMap = Record<string, ImageMeta>;

const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

/** CSS `object-position` for an image's focal point (centred when unset). */
export function focalPosition(meta?: ImageMeta): string {
  return `${meta?.x ?? 50}% ${meta?.y ?? 50}%`;
}

export function isShownOn(meta: ImageMeta | undefined, device: ImageDevice): boolean {
  return !meta?.devices || meta.devices.includes(device);
}

/** Breakpoints match Tailwind: mobile < 768px, tablet 768–1023px, desktop ≥ 1024px. */
export function deviceForWidth(width: number): ImageDevice {
  return width < 768 ? "mobile" : width < 1024 ? "tablet" : "desktop";
}

/** Clean untrusted input: only known URLs, clamped numbers, valid devices. Drops no-op entries. */
export function sanitizeImageMeta(raw: unknown, urls: readonly string[]): ImageMetaMap {
  const out: ImageMetaMap = {};
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return out;
  for (const url of urls) {
    const v = (raw as Record<string, unknown>)[url];
    if (typeof v !== "object" || v === null) continue;
    const { x, y, devices } = v as Record<string, unknown>;
    const meta: ImageMeta = {};
    if (typeof x === "number" && Number.isFinite(x) && typeof y === "number" && Number.isFinite(y)) {
      if (clamp(x) !== 50 || clamp(y) !== 50) {
        meta.x = clamp(x);
        meta.y = clamp(y);
      }
    }
    if (Array.isArray(devices)) {
      const set = IMAGE_DEVICES.filter((d) => devices.includes(d));
      // Hiding an image everywhere makes no sense; treat empty as "all".
      if (set.length > 0 && set.length < IMAGE_DEVICES.length) meta.devices = set;
    }
    if (meta.x !== undefined || meta.devices) out[url] = meta;
  }
  return out;
}

/** Tailwind classes that show an element only on `devices` (hidden by default). Empty = all devices. */
export function deviceClasses(devices: readonly ImageDevice[]): string {
  if (devices.length >= IMAGE_DEVICES.length) return "";
  const on: Record<ImageDevice, string> = {
    mobile: "max-md:block",
    tablet: "md:max-lg:block",
    desktop: "lg:block",
  };
  return ["hidden", ...devices.map((d) => on[d])].join(" ");
}

export interface CoverVariant {
  url: string;
  devices: ImageDevice[];
}

/**
 * The cover image per device. If the cover is hidden on a device, that device gets the first
 * gallery photo enabled for it (or the cover itself when none is). Devices sharing a photo are grouped.
 */
export function coverVariants(cover: string, images: readonly string[] | undefined, meta?: ImageMetaMap): CoverVariant[] {
  const gallery = [cover, ...(images ?? [])].filter(Boolean);
  const byUrl = new Map<string, ImageDevice[]>();
  for (const device of IMAGE_DEVICES) {
    const url = gallery.find((u) => isShownOn(meta?.[u], device)) ?? cover;
    byUrl.set(url, [...(byUrl.get(url) ?? []), device]);
  }
  return [...byUrl].map(([url, devices]) => ({ url, devices }));
}
