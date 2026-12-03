import type { Property } from "@/types/property";
import { PropertyCard } from "@/components/PropertyCard";
import { ScrollRow } from "@/components/ScrollRow";

const MAX = 8;

/** Same type and zone first, then same type, then same zone, then the rest in catalog order. */
function pickAlternatives(all: Property[], current: Property): Property[] {
  const score = (p: Property) => (p.type === current.type ? 2 : 0) + (p.zone === current.zone ? 1 : 0);
  return all
    .filter((p) => p.id !== current.id && p.imageUrl)
    .map((p, i) => ({ p, i, s: score(p) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, MAX)
    .map(({ p }) => p);
}

export function AlternativeProperties({ all, current }: { all: Property[]; current: Property }) {
  const items = pickAlternatives(all, current);
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="alternatives-title" className="bg-surface-raised">
      <div className="container-page py-12 sm:py-24">
        <header className="mb-7 px-3 sm:mb-10 sm:px-0">
          <p className="text-xs uppercase tracking-luxury text-ink-muted">Más opciones</p>
          <h2 id="alternatives-title" className="mt-3 font-display text-3xl font-normal tracking-tight sm:text-4xl">
            Propiedades alternativas
          </h2>
        </header>
        <ScrollRow label="Propiedades alternativas">
          {items.map((property) => (
            <li key={property.id} className="w-[85%] shrink-0 snap-start sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.7rem)]">
              <PropertyCard property={property} featured />
            </li>
          ))}
        </ScrollRow>
      </div>
    </section>
  );
}
