import { NextResponse } from "next/server";
import { can } from "@/lib/admin/rbac";
import { getServerSession, sameOrigin } from "@/lib/server/admin-session";
import { syncTera } from "@/lib/server/tera-sync";

export const maxDuration = 60;
const noStore = { "Cache-Control": "no-store" };

/** Manual "Sincronizar con Tera" from the dashboard. admin and superadmin only. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Origen no permitido." }, { status: 403 });
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "No autenticado." }, { status: 401, headers: noStore });
  if (!can(session.role, "config:manage")) return NextResponse.json({ error: "Acceso no autorizado." }, { status: 403, headers: noStore });
  try {
    return NextResponse.json({ ok: true, ...(await syncTera()) }, { headers: noStore });
  } catch (error) {
    console.error("[tera] manual sync failed:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "No pudimos sincronizar con Tera." }, { status: 502, headers: noStore });
  }
}
