import { NextResponse } from "next/server";
import { can } from "@/lib/admin/rbac";
import { parseMaintenance } from "@/lib/maintenance";
import { getServerSession, sameOrigin } from "@/lib/server/admin-session";
import { readMaintenance, writeMaintenance } from "@/lib/server/maintenance-store";

const noStore = { "Cache-Control": "no-store" };

/** admin and superadmin only (permission `config:manage`). */
async function authorize() {
  const session = await getServerSession();
  if (!session) return { error: NextResponse.json({ error: "No autenticado." }, { status: 401, headers: noStore }) };
  if (!can(session.role, "config:manage")) {
    return { error: NextResponse.json({ error: "Acceso no autorizado." }, { status: 403, headers: noStore }) };
  }
  return { session };
}

export async function GET() {
  const auth = await authorize();
  if (auth.error) return auth.error;
  return NextResponse.json({ maintenance: await readMaintenance() }, { headers: noStore });
}

export async function PUT(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Origen no permitido." }, { status: 403 });
  const auth = await authorize();
  if (auth.error) return auth.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }
  const input = parseMaintenance(body);
  const state = { ...input, updatedAt: new Date().toISOString(), updatedBy: auth.session.name };
  try {
    await writeMaintenance(state);
  } catch (error) {
    console.error("[maintenance] failed to save:", error);
    return NextResponse.json({ error: "No pudimos guardar el modo mantenimiento." }, { status: 500, headers: noStore });
  }
  return NextResponse.json({ maintenance: state }, { headers: noStore });
}
