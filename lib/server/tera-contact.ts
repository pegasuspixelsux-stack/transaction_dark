/** Sends a website contact to the Tera CRM (POST api.tera.uy/contact/). Server-only; never throws. */
import type { Lead } from "@/types/admin";

const CONTACT_URL = "https://api.tera.uy/contact/";

/** Only real contacts: a name and a way to reach them. Taps on the WhatsApp / call buttons carry neither. */
export const shouldForwardLead = (lead: Pick<Lead, "name" | "email" | "phone" | "source">) =>
  Boolean(process.env.TERA_TOKEN?.trim()) && !lead.source.startsWith("direct-") && Boolean(lead.name && (lead.email || lead.phone));

export async function forwardLeadToTera(lead: Lead): Promise<void> {
  const token = process.env.TERA_TOKEN?.trim();
  if (!token) return;
  const message = [lead.message, lead.propertyTitle ? `Propiedad: ${lead.propertyTitle}${lead.propertyId ? ` (${lead.propertyId})` : ""}` : ""]
    .filter(Boolean)
    .join("\n");
  const body = new URLSearchParams({
    token,
    data: JSON.stringify({
      Nombre: lead.name,
      Mail: lead.email,
      Telefono: lead.phone,
      ...(message ? { Mensaje: message } : {}),
    }),
  });
  try {
    const res = await fetch(CONTACT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error(`[tera] contact ${lead.id} rejected: HTTP ${res.status}`);
  } catch (error) {
    console.error(`[tera] contact ${lead.id} not sent:`, error);
  }
}
