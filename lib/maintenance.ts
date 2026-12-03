/** Maintenance mode: while `enabled`, visitors see a maintenance page instead of the public site. */
export interface MaintenanceState {
  enabled: boolean;
  /** Shown to visitors under the heading. */
  message: string;
  /** ISO time of the last change. */
  updatedAt?: string;
  /** Who last changed it (name). */
  updatedBy?: string;
}

export const MAX_MAINTENANCE_MESSAGE = 300;

export const DEFAULT_MAINTENANCE: MaintenanceState = {
  enabled: false,
  message: "Estamos realizando mejoras en el sitio. Volvemos muy pronto.",
};

/** Validate untrusted input (API body or stored document). */
export function parseMaintenance(raw: unknown): MaintenanceState {
  const v = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const message = typeof v.message === "string" ? v.message.trim().slice(0, MAX_MAINTENANCE_MESSAGE) : "";
  return {
    enabled: v.enabled === true,
    message: message || DEFAULT_MAINTENANCE.message,
    ...(typeof v.updatedAt === "string" ? { updatedAt: v.updatedAt } : {}),
    ...(typeof v.updatedBy === "string" ? { updatedBy: v.updatedBy.slice(0, 120) } : {}),
  };
}
