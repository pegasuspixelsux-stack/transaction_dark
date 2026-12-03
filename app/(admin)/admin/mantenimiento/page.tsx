import { MaintenanceManager } from "@/components/admin/MaintenanceManager";
import { getSiteConfig } from "@/lib/server/public-config";

export default async function MaintenancePage() {
  const config = await getSiteConfig();
  return <MaintenanceManager brand={{ name: config.agency.name, logoUrl: config.agency.logoUrl }} />;
}
