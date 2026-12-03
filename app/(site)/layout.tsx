import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/lib/theme-context";
import { SiteHeader } from "@/components/SiteHeader";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { montserrat, playfair } from "@/lib/fonts";
import { getSiteConfig } from "@/lib/server/public-config";
import { brandingMetadata } from "@/lib/server/site-metadata";
import "../globals.css";

/** Lets the fixed bottom nav sit against the true screen edge on iOS Safari. */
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
        <ThemeProvider>
          <SiteHeader />
          {children}
          <MobileBottomNav />
        </ThemeProvider>
      </body>
    </html>
  );
}
