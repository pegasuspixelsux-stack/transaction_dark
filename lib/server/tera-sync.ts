/**
 * Pulls the property list from the Tera CRM and merges it into our catalog. Server-only.
 * Tera owns the listing data; the dashboard keeps what Tera doesn't know: featured / hero flags,
 * assigned agent, photo framing, and the published state of properties Tera still lists as active.
 */
import { mapTeraProperty } from "@/lib/tera";
import type { AdminProperty } from "@/types/admin";
import { readProperties, writeProperties } from "@/lib/server/property-store";
import { readPropertyTypes } from "@/lib/server/property-type-store";
import { readZones } from "@/lib/server/zone-store";

const FEED_URL = "https://tera.uy/apibot/publicacionesTotal";

export interface TeraSyncResult {
  /** Properties in the Tera feed. */
  total: number;
  created: number;
  updated: number;
  unchanged: number;
  /** Previously synced properties that Tera no longer lists as active (set to draft, never deleted). */
  unpublished: number;
  skipped: { id: string; reason: string }[];
  /** City / area names with no matching zone under Zonas. */
  unmatchedZones: string[];
}

export const teraConfigured = () => Boolean(process.env.TERA_TOKEN?.trim());

async function fetchFeed(): Promise<unknown[]> {
  const token = process.env.TERA_TOKEN?.trim();
  if (!token) throw new Error("Falta la variable TERA_TOKEN.");
  const res = await fetch(FEED_URL, {
    headers: { "x-tera-token": token },
    cache: "no-store",
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) throw new Error(`Tera respondió ${res.status}.`);
  const data: unknown = await res.json();
  // An empty or malformed answer must never be read as "everything was removed".
  if (!Array.isArray(data) || data.length === 0) throw new Error("Tera devolvió una lista vacía; no se cambió nada.");
  return data;
}

export async function syncTera(): Promise<TeraSyncResult> {
  const [feed, current, zones, types] = await Promise.all([fetchFeed(), readProperties(), readZones(), readPropertyTypes()]);
  const ctx = {
    zones: zones.map((z) => z.name),
    types: types.map((t) => ({ id: t.id, label: t.label })),
  };

  const result: TeraSyncResult = { total: feed.length, created: 0, updated: 0, unchanged: 0, unpublished: 0, skipped: [], unmatchedZones: [] };
  const now = new Date().toISOString();
  const previous = new Map(current.filter((p) => p.tera).map((p) => [p.tera!.id, p]));
  const replaced = new Map<string, AdminProperty>();
  const added: AdminProperty[] = [];
  const unmatched = new Set<string>();
  const seen = new Set<string>();

  for (const raw of feed) {
    const mapped = mapTeraProperty(raw, ctx);
    if (!mapped.ok) {
      result.skipped.push({ id: mapped.id, reason: mapped.reason });
      continue;
    }
    const { property, active, stamp } = mapped;
    const teraId = property.tera!.id;
    seen.add(teraId);
    if (mapped.unmatchedZone) unmatched.add(mapped.unmatchedZone);

    const prev = previous.get(teraId);
    if (prev && prev.tera!.stamp === stamp && prev.tera!.active === active) {
      result.unchanged++;
      continue;
    }
    const status = !active ? "draft" : prev ? (prev.tera!.active ? prev.status : "published") : "published";
    const next: AdminProperty = {
      ...prev,
      ...property,
      id: prev?.id ?? property.id,
      status,
      assignedAgentId: prev?.assignedAgentId ?? null,
      featured: prev?.featured ?? false,
      hero: prev?.hero ?? false,
      updatedAt: now,
    };
    if (prev) {
      replaced.set(prev.id, next);
      result.updated++;
    } else {
      added.push(next);
      result.created++;
    }
  }

  // Properties we synced before that Tera no longer lists: take them offline, keep the record.
  for (const [teraId, prev] of previous) {
    if (seen.has(teraId) || !prev.tera!.active) continue;
    replaced.set(prev.id, { ...prev, status: "draft", tera: { ...prev.tera!, active: false }, updatedAt: now });
    result.unpublished++;
  }
  result.unmatchedZones = [...unmatched].sort();

  if (replaced.size > 0 || added.length > 0) {
    await writeProperties([...added, ...current.map((p) => replaced.get(p.id) ?? p)]);
  }
  return result;
}
