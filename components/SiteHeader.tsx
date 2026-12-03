import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { SOCIAL } from "@/components/social-icons";
import { HeaderScrollState } from "@/components/HeaderScrollState";
import { MobileNav } from "@/components/MobileNav";
import { getSiteConfig, telHref } from "@/lib/server/public-config";
import { brandLogos } from "@/lib/site-config";

const NAV_LINKS: { label: string; href: string }[] = [
  { label: "Inicio", href: "/" },
  { label: "Propiedades", href: "/propiedades" },
  { label: "Inversiones", href: "/inversiones" },
  { label: "Zonas", href: "/#zonas" },
  { label: "Nosotros", href: "/#nosotros" },
  { label: "Contacto", href: "/#contacto" },
];

const focusRing =
  "focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink dark:focus-visible:outline-white";

export async function SiteHeader() {
  const config = await getSiteConfig();
  const logos = brandLogos(config.agency);
  const { lat, lng } = config.address.coordinates;
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  return (
    <header className="fixed inset-x-0 top-0 z-50 animate-header-drop rounded-b-xl bg-surface pt-[env(safe-area-inset-top)] transition-[background-color,backdrop-filter] duration-300 motion-reduce:transition-none nav:rounded-none nav:data-scrolled:bg-surface/70 nav:data-scrolled:backdrop-blur-xl dark:text-white">
      <HeaderScrollState />
      <nav className="container-page flex h-[var(--header-h)] items-center justify-between">
        <Link
          href="/"
          aria-label="Transaction — inicio"
          className={`flex min-w-0 items-center gap-2 sm:gap-2.5 ${focusRing}`}
        >
          {logos.light ? (
            <>
              <Image src={logos.light} alt="" width={112} height={28} className="h-7 w-auto max-w-20 shrink-0 object-contain sm:max-w-28 dark:hidden" />
              <Image src={logos.dark} alt="" width={112} height={28} className="hidden h-7 w-auto max-w-20 shrink-0 object-contain sm:max-w-28 dark:block" />
            </>
          ) : (
            <div className="flex size-4 items-center justify-center rounded-full border border-blue-800 dark:border-sky-600 text-[8px] font-bold text-blue-800 dark:text-sky-600">
              T
            </div>
          )}
          <span className="truncate text-xs font-light uppercase tracking-[0.2em] text-ink sm:text-sm sm:tracking-wordmark dark:text-white">
            {config.agency.name}
          </span>
        </Link>

        <ul className="hidden items-center gap-8 nav:flex wide:gap-10">
          {NAV_LINKS.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                className={`text-xs uppercase tracking-luxury text-ink/85 transition-colors hover:text-ink dark:text-white/85 dark:hover:text-white ${focusRing}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-4 sm:gap-6">
          <a
            href={mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ubicación"
            className={`-m-3 p-3 text-ink/85 transition-colors hover:text-ink dark:text-white/85 dark:hover:text-white ${focusRing}`}
          >
            <MapPin size={18} strokeWidth={1.5} />
          </a>
          <a
            href={telHref(config.contact.phones[0])}
            aria-label="Llamar"
            className={`-m-3 p-3 text-ink/85 transition-colors hover:text-ink dark:text-white/85 dark:hover:text-white ${focusRing}`}
          >
            <Phone size={18} strokeWidth={1.5} />
          </a>
          <div className="nav:hidden">
            <MobileNav
              links={NAV_LINKS}
              social={SOCIAL.filter(({ key }) => config.social[key]).map(({ label, key, path }) => ({
                label,
                path,
                href: config.social[key],
              }))}
            />
          </div>
        </div>
      </nav>
    </header>
  );
}
