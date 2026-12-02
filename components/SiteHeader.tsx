import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { SOCIAL } from "@/components/social-icons";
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
    <header className="fixed inset-x-0 top-0 z-50 bg-transparent transition-colors dark:text-white">
      <nav className="container-page flex items-center justify-between pb-5 pt-[calc(1.25rem+env(safe-area-inset-top))]">
        <Link
          href="/"
          aria-label="Transaction — inicio"
          className={`flex items-center gap-2.5 ${focusRing}`}
        >
          {logos.light ? (
            <>
              <Image src={logos.light} alt="" width={112} height={28} className="h-7 w-auto max-w-28 object-contain dark:hidden" />
              <Image src={logos.dark} alt="" width={112} height={28} className="hidden h-7 w-auto max-w-28 object-contain dark:block" />
            </>
          ) : (
            <div className="flex size-4 items-center justify-center rounded-full border border-blue-800 dark:border-sky-600 text-[8px] font-bold text-blue-800 dark:text-sky-600">
              T
            </div>
          )}
          <span className="text-sm font-medium uppercase tracking-wordmark text-ink dark:text-white">
            {config.agency.name}
          </span>
        </Link>

        <ul className="hidden items-center gap-8 nav:flex wide:gap-10">
          {NAV_LINKS.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                className={`text-xs font-medium uppercase tracking-luxury text-ink transition-colors hover:text-ink/70 dark:text-white dark:hover:text-white/75 ${focusRing}`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-5 sm:gap-6">
          <a
            href={mapsHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ubicación"
            className={`-m-3 p-3 font-medium text-ink transition-colors hover:text-ink/70 dark:text-white dark:hover:text-white/75 ${focusRing}`}
          >
            <MapPin size={20} strokeWidth={2} />
          </a>
          <a
            href={telHref(config.contact.phones[0])}
            aria-label="Llamar"
            className={`-m-3 p-3 font-medium text-ink transition-colors hover:text-ink/70 dark:text-white dark:hover:text-white/75 ${focusRing}`}
          >
            <Phone size={20} strokeWidth={2} />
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
