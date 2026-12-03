/**
 * Persistence for maintenance mode. Server-only.
 * Firestore (`settings/maintenance`) when Firebase Admin is configured, otherwise
 * `data/maintenance.json` (override with MAINTENANCE_PATH) for local development.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import { adminDb } from "@/lib/server/firebase-admin";
import { DEFAULT_MAINTENANCE, parseMaintenance, type MaintenanceState } from "@/lib/maintenance";

const DOC = { collection: "settings", id: "maintenance" };

const filePath = () => process.env.MAINTENANCE_PATH ?? path.join(process.cwd(), "data", "maintenance.json");

export async function readMaintenance(): Promise<MaintenanceState> {
  const db = adminDb();
  if (db) {
    try {
      const snap = await db.collection(DOC.collection).doc(DOC.id).get();
      return snap.exists ? parseMaintenance(snap.data()) : DEFAULT_MAINTENANCE;
    } catch (error) {
      console.error("[maintenance] could not read Firestore, assuming off:", error);
      return DEFAULT_MAINTENANCE;
    }
  }
  try {
    return parseMaintenance(JSON.parse(await fs.readFile(/*turbopackIgnore: true*/ filePath(), "utf8")));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
      console.error("[maintenance] could not read stored state, assuming off:", error);
    }
    return DEFAULT_MAINTENANCE;
  }
}

export async function writeMaintenance(state: MaintenanceState): Promise<void> {
  const db = adminDb();
  if (db) {
    await db.collection(DOC.collection).doc(DOC.id).set(JSON.parse(JSON.stringify(state)));
    return;
  }
  const target = filePath();
  await fs.mkdir(/*turbopackIgnore: true*/ path.dirname(target), { recursive: true });
  const tmp = `${target}.${process.pid}.tmp`;
  await fs.writeFile(/*turbopackIgnore: true*/ tmp, JSON.stringify(state, null, 2), "utf8");
  await fs.rename(/*turbopackIgnore: true*/ tmp, target);
}
