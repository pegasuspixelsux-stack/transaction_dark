import { NextResponse } from "next/server";
import { syncTera } from "@/lib/server/tera-sync";

export const maxDuration = 60;

/**
 * Scheduled sync (see vercel.json). Vercel sends `Authorization: Bearer $CRON_SECRET`;
 * without that secret configured the endpoint refuses every call.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }
  try {
    return NextResponse.json({ ok: true, ...(await syncTera()) });
  } catch (error) {
    console.error("[tera] scheduled sync failed:", error);
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "Error" }, { status: 502 });
  }
}
