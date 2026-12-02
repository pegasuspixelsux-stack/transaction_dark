import type { Metadata, Viewport } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { montserrat, playfair } from "@/lib/fonts";
import { getSiteConfig } from "@/lib/server/public-config";
import { brandingMetadata } from "@/lib/server/site-metadata";
import "../globals.css";

/** Let the page run under the iPhone status bar / notch (hero is full-bleed). */
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#ffffff" };

/** Title, description, favicon and share preview from the saved settings (Configuración del sitio). */
export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: config.agency.name,
    description: config.agency.tagline || "Propiedades de autor frente al mar en Punta del Este.",
    ...brandingMetadata(config),
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-UY"
      suppressHydrationWarning
      className={`${playfair.variable} ${montserrat.variable} min-h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-x-clip pb-28 sm:pb-0 bg-surface text-ink">
        <SiteHeader />
        {children}
        <MobileBottomNav />
      </body>
    </html>
  );
}
