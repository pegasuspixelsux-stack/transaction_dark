import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/lib/theme-context";
import { SiteHeader } from "@/components/SiteHeader";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { montserrat, playfair } from "@/lib/fonts";
import { MaintenanceScreen } from "@/components/MaintenanceScreen";
import { getServerSession } from "@/lib/server/admin-session";
import { readMaintenance } from "@/lib/server/maintenance-store";
import { getSiteConfig } from "@/lib/server/public-config";
import { brandingMetadata } from "@/lib/server/site-metadata";
import "../globals.css";

/** Lets the fixed bottom nav sit against the true screen edge on iOS Safari. */
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#ffffff" };

/** Title, description, favicon and share preview from the saved settings (Configuración del sitio). */
export async function generateMetadata(): Promise<Metadata> {
  const [config, maintenance] = await Promise.all([getSiteConfig(), readMaintenance()]);
  return {
    ...(maintenance.enabled ? { robots: { index: false, follow: false } } : {}),
    title: config.agency.name,
    description: config.agency.tagline || "Propiedades de autor frente al mar en Punta del Este.",
    ...brandingMetadata(config),
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [maintenance, session] = await Promise.all([readMaintenance(), getServerSession()]);
  // Visitors get the maintenance page; signed-in staff still see the real site (with a notice).
  const blocked = maintenance.enabled && !session;
  const config = blocked ? await getSiteConfig() : null;
  return (
    <html
      lang="es-UY"
      suppressHydrationWarning
      className={`${playfair.variable} ${montserrat.variable} h-full antialiased`}
    >
      <head>
        {/* Light by default; apply the saved choice before first paint to avoid a flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col pb-28 sm:pb-0 bg-surface text-ink dark:bg-zinc-950 dark:text-white">
        {blocked && config ? (
          <MaintenanceScreen name={config.agency.name} logoUrl={config.agency.logoUrl} message={maintenance.message} />
        ) : (
          <ThemeProvider>
            {maintenance.enabled ? (
              <p role="status" className="fixed inset-x-0 top-0 z-[100] bg-amber-300 px-4 py-1.5 text-center text-xs text-slate-900">
                Modo mantenimiento activo: los visitantes no ven el sitio. Solo vos, con tu sesión del panel.
              </p>
            ) : null}
            <SiteHeader />
            {children}
            <MobileBottomNav />
          </ThemeProvider>
        )}
      </body>
    </html>
  );
}
