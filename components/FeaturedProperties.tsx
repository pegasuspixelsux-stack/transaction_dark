import Link from "next/link";
import { getPublicProperties, pickFeatured } from "@/lib/server/public-properties";
import { PropertyCard } from "@/components/PropertyCard";

export async function FeaturedProperties() {
  const featured = pickFeatured(await getPublicProperties());
  return (
    <section id="destacados" className="relative z-30 -mt-8 scroll-mt-[calc(5rem+env(safe-area-inset-top))] rounded-t-[2rem] bg-surface-raised sm:mt-0 sm:rounded-none">
      <div className="container-page py-12 sm:py-32">
      <header className="mb-7 px-3 sm:mb-14 sm:px-0 flex items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-luxury text-ink-muted">Selección</p>
          <h2 className="mt-3 font-display text-3xl font-normal tracking-tight sm:text-4xl">
            Propiedades destacadas
          </h2>
        </div>
        <Link
          href="/propiedades"
          className="hidden shrink-0 text-xs uppercase tracking-luxury text-ink-muted transition-colors hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-ink sm:block"
        >
          Buscar propiedades
        </Link>
      </header>
      {/* Mobile: horizontal scroller, each card 85% of the width so the next one peeks in. */}
      <div className="-mx-3 flex snap-x snap-mandatory scroll-px-3 gap-4 overflow-x-auto px-3 pb-2 [scrollbar-width:none] sm:hidden [&::-webkit-scrollbar]:hidden">
        {featured.slice(0, 5).map((property) => (
          <div key={property.id} className="w-[85%] shrink-0 snap-start">
            <PropertyCard property={property} featured />
          </div>
        ))}
      </div>
      {/* Desktop. First row: 2-up. Remaining rows: 3-up. */}
      <div className="hidden sm:block">
        <div className="grid gap-8 sm:grid-cols-2">
          {featured.slice(0, 2).map((property) => (
            <PropertyCard key={property.id} property={property} featured />
          ))}
        </div>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {featured.slice(2, 5).map((property) => (
            <PropertyCard key={property.id} property={property} featured />
          ))}
        </div>
      </div>
      <div className="mt-7 px-3 sm:mt-14 sm:px-0 flex justify-end">
        <Link
          href="/propiedades"
          className="text-xs uppercase tracking-luxury text-ink-muted transition-colors hover:text-ink dark:text-white/75 dark:hover:text-white"
        >
          Ver todo el inventario
        </Link>
      </div>
      </div>
    </section>
  );
}
