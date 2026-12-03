import type { CSSProperties } from "react";

/** Per-image display settings, keyed by image URL (see `imageMeta` on properties). */
export type ImageDevice = "mobile" | "tablet" | "desktop";
export type Orientation = "portrait" | "landscape";
/** One of the six screens an image can be framed for. */
export type ViewKey = `${ImageDevice}-${Orientation}`;

export const IMAGE_DEVICES: readonly ImageDevice[] = ["mobile", "tablet", "desktop"];
export const ORIENTATIONS: readonly Orientation[] = ["portrait", "landscape"];
export const VIEW_KEYS: readonly ViewKey[] = IMAGE_DEVICES.flatMap((d) => ORIENTATIONS.map((o) => `${d}-${o}` as ViewKey));

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 3;

export interface Focal {
  x: number;
  y: number;
}

/** Framing of an image on one screen. Absent fields fall back to the legacy device-level settings. */
export interface ImageView {
  /** Focal point, % of the image (0–100). */
  x?: number;
  y?: number;
  /** 1 = image fills the box; up to 3 = zoomed in around the focal point. */
  zoom?: number;
  /** false = the image is not published on this screen. */
  shown?: boolean;
}

export interface ImageMeta {
  views?: Partial<Record<ViewKey, ImageView>>;
  /** Legacy (per device) settings, still honoured for views without their own. */
  focal?: Partial<Record<ImageDevice, Focal>>;
  x?: number;
  y?: number;
  devices?: ImageDevice[];
}

export type ImageMetaMap = Record<string, ImageMeta>;

export interface ResolvedView {
  x: number;
  y: number;
  zoom: number;
  shown: boolean;
}

const clamp = (n: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));

export const deviceOf = (key: ViewKey): ImageDevice => key.split("-")[0] as ImageDevice;

/** The effective framing of an image on one screen. */
export function resolveView(meta: ImageMeta | undefined, key: ViewKey): ResolvedView {
  const device = deviceOf(key);
  const v = meta?.views?.[key];
  const legacy = meta?.focal?.[device];
  const legacyXY = typeof meta?.x === "number" && typeof meta?.y === "number" ? { x: meta.x, y: meta.y } : { x: 50, y: 50 };
  const base = legacy ?? legacyXY;
  return {
    x: v?.x ?? base.x,
    y: v?.y ?? base.y,
    zoom: v?.zoom ?? 1,
    shown: v?.shown ?? (!meta?.devices || meta.devices.includes(device)),
  };
}

/** Breakpoints match Tailwind: mobile < 768px, tablet 768–1023px, desktop ≥ 1024px. */
export function deviceForWidth(width: number): ImageDevice {
  return width < 768 ? "mobile" : width < 1024 ? "tablet" : "desktop";
}

export function viewForWindow(width: number, height: number): ViewKey {
  return `${deviceForWidth(width)}-${height > width ? "portrait" : "landscape"}`;
}

/** Style for an image box in the admin editor (same math as the public CSS). */
export function viewStyle(meta: ImageMeta | undefined, key: ViewKey): CSSProperties {
  const { x, y, zoom } = resolveView(meta, key);
  return { objectPosition: `${x}% ${y}%`, transformOrigin: `${x}% ${y}%`, scale: zoom };
}

const CODE: Record<ViewKey, string> = {
  "mobile-portrait": "mp",
  "mobile-landscape": "ml",
  "tablet-portrait": "tp",
  "tablet-landscape": "tl",
  "desktop-portrait": "dp",
  "desktop-landscape": "dl",
};

/**
 * CSS variables read by `.view-img` (globals.css), which switches framing with the screen.
 * `activeViews`: the screens this element is displayed on (others get `display: none`); omit for all.
 */
export function viewVars(meta: ImageMeta | undefined, activeViews?: readonly ViewKey[]): CSSProperties {
  const vars: Record<string, string | number> = {};
  for (const key of VIEW_KEYS) {
    const { x, y, zoom } = resolveView(meta, key);
    const c = CODE[key];
    vars[`--p-${c}`] = `${x}% ${y}%`;
    vars[`--z-${c}`] = zoom;
    vars[`--v-${c}`] = !activeViews || activeViews.includes(key) ? "block" : "none";
  }
  return vars as CSSProperties;
}

export interface CoverVariant {
  url: string;
  views: ViewKey[];
}

/**
 * The cover image per screen. If the cover is hidden on a screen, that screen gets the first
 * gallery photo enabled for it (or the cover itself when none is). Screens sharing a photo are grouped.
 */
export function coverVariants(cover: string, images: readonly string[] | undefined, meta?: ImageMetaMap): CoverVariant[] {
  const gallery = [cover, ...(images ?? [])].filter(Boolean);
  const byUrl = new Map<string, ViewKey[]>();
  for (const key of VIEW_KEYS) {
    const url = gallery.find((u) => resolveView(meta?.[u], key).shown) ?? cover;
    byUrl.set(url, [...(byUrl.get(url) ?? []), key]);
  }
  return [...byUrl].map(([url, views]) => ({ url, views }));
}

/** Clean untrusted input: only known URLs, clamped numbers, valid keys. Drops no-op entries. */
export function sanitizeImageMeta(raw: unknown, urls: readonly string[]): ImageMetaMap {
  const out: ImageMetaMap = {};
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return out;
  const isNum = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);
  for (const url of urls) {
    const v = (raw as Record<string, unknown>)[url];
    if (typeof v !== "object" || v === null) continue;
    const { views } = v as Record<string, unknown>;
    const clean: Partial<Record<ViewKey, ImageView>> = {};
    if (typeof views === "object" && views !== null) {
      for (const key of VIEW_KEYS) {
        const rv = (views as Record<string, unknown>)[key];
        if (typeof rv !== "object" || rv === null) continue;
        const { x, y, zoom, shown } = rv as Record<string, unknown>;
        const view: ImageView = {};
        if (isNum(x) && isNum(y) && (Math.round(x) !== 50 || Math.round(y) !== 50)) {
          view.x = Math.round(clamp(x));
          view.y = Math.round(clamp(y));
        }
        if (isNum(zoom) && Math.round(zoom * 20) !== 20) view.zoom = Math.round(clamp(zoom, MIN_ZOOM, MAX_ZOOM) * 20) / 20;
        if (shown === false) view.shown = false;
        if (Object.keys(view).length) clean[key] = view;
      }
    }
    // Never hide an image on every screen.
    if (VIEW_KEYS.every((k) => clean[k]?.shown === false)) for (const k of VIEW_KEYS) delete clean[k]!.shown;
    if (Object.keys(clean).length) out[url] = { views: clean };
  }
  return out;
}

/** Turn legacy per-device settings into explicit per-screen views (so the editor works on one model). */
export function migrateImageMeta(meta: ImageMeta | undefined): ImageMeta | undefined {
  if (!meta) return meta;
  const views: Partial<Record<ViewKey, ImageView>> = {};
  for (const key of VIEW_KEYS) {
    const r = resolveView(meta, key);
    const view: ImageView = {};
    if (r.x !== 50 || r.y !== 50) Object.assign(view, { x: r.x, y: r.y });
    if (r.zoom !== 1) view.zoom = r.zoom;
    if (!r.shown) view.shown = false;
    if (Object.keys(view).length) views[key] = view;
  }
  return Object.keys(views).length ? { views } : undefined;
}
