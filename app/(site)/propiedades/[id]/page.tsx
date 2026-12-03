import { notFound } from "next/navigation";
import { Bed, Bath, Ruler, Calendar, MapPin, FileText, MoveHorizontal } from "lucide-react";
import { getPublicProperties } from "@/lib/server/public-properties";
import { PropertySlideshow } from "@/components/PropertySlideshow";
import { PropertyInquiryActions } from "@/components/PropertyInquiryActions";
import { AgentCard } from "@/components/AgentCard";
import { AlternativeProperties } from "@/components/AlternativeProperties";
import { SiteFooter } from "@/components/SiteFooter";
import { AGenteConcierge } from "@/components/AGenteConcierge";
import { findZone, zonePlace } from "@/lib/zones";
import { displayPrice } from "@/lib/properties";
import { brandLogos, isAgentEnabled } from "@/lib/site-config";
import { getPublicPropertyTypes, getPublicZones, getSiteConfig, waNumber } from "@/lib/server/public-config";
import { findType } from "@/lib/property-types";

export default async function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const config = await getSiteConfig();
  const whatsapp = waNumber(config.whatsapp.primary.number);
  const allProperties = await getPublicProperties();
  const property = allProperties.find((p) => p.id === id);

  if (!property) {
    notFound();
  }
  // Zone centre if the zone is known, otherwise the office address.
  const center = findZone(await getPublicZones(), property.zone) ?? config.address.coordinates;

  const images = (property.images?.length ? property.images : [property.imageUrl]).filter(Boolean);
  const isBuilt = findType(await getPublicPropertyTypes(), property.type)?.built ?? false;
  const bathrooms = property.bathrooms ?? (isBuilt ? 3 : 0);
  const area = property.area ?? 450;
  const yearBuilt = property.yearBuilt ?? (isBuilt ? 2015 : undefined);
  const description =
    property.description ||
    `${property.title} es una propiedad excepcional ubicada en el corazón de ${property.zone}. Con arquitectura moderna y detalles de lujo, esta residencia ofrece vistas panorámicas al mar y acceso directo a las playas más exclusivas de Punta del Este. Cada espacio ha sido cuidadosamente diseñado para maximizar la luz natural y la conexión con el paisaje costero.`;

  const features = property.features || [
    "Acceso directo a playa",
    "Piscina climatizada",
    "Spa privado",
    "Cine en casa",
    "Seguridad 24/7",
    "Garaje para 4 autos",
  ];

  const amenities = property.amenities || [
    "Cocina gourmet",
    "Biblioteca",
    "Sala de juegos",
    "Bodega",
    "Terraza panorámica",
    "Solarium",
    "Lavandería",
    "Almacenamiento",
  ];

  const specs = [
    property.bedrooms > 0 ? { icon: Bed, text: `${property.bedrooms} ${property.bedrooms === 1 ? "dorm" : "dorms"}` } : null,
    bathrooms > 0 ? { icon: Bath, text: `${bathrooms} ${bathrooms === 1 ? "baño" : "baños"}` } : null,
    area > 0 ? { icon: Ruler, text: `${area.toLocaleString("es-UY")} m²` } : null,
    yearBuilt ? { icon: Calendar, text: String(yearBuilt) } : null,
    property.padron ? { icon: FileText, text: `Padrón ${property.padron}` } : null,
    property.frontage ? { icon: MoveHorizontal, text: `Frente ${property.frontage.toLocaleString("es-UY")} m` } : null,
  ].filter((x): x is NonNullable<typeof x> => x !== null);

  // Reference, place and title overlay the hero photo on every screen size.
  const heroOverlay = (
    <div className="text-white">
      <p className="mb-2 text-xl font-light tracking-tight drop-shadow-md md:text-2xl">{displayPrice(property)}</p>
      <p className="text-xs uppercase tracking-luxury text-white/80 [text-shadow:0_1px_6px_rgba(0,0,0,0.5)]">
        Ref. {property.id} · {zonePlace(property.zone, property.city)}
      </p>
      {/* Phones: wraps. Desktop: one line across the full content width; a longer title ends in "…" (full title on hover). */}
      <h1
        title={property.title}
        className="mt-2 w-full font-display text-3xl font-normal leading-tight tracking-tight drop-shadow-md md:truncate md:text-5xl"
      >
        {property.title}
      </h1>
    </div>
  );

  return (
    <>
      <main className="min-h-full">
        {/* Hero Slideshow */}
        {images.length > 0 ? (
          <PropertySlideshow images={images} imageMeta={property.imageMeta} title={property.title}>
            {heroOverlay}
          </PropertySlideshow>
        ) : (
          <section className="relative flex h-[calc(100dvh-var(--nav-gap)-var(--nav-pill)-0.75rem+var(--intro-overlap))] min-h-[30rem] sm:h-auto sm:min-h-dvh w-full items-center justify-center overflow-hidden bg-neutral-950 text-xs uppercase tracking-luxury text-white/60">
            Fotos próximamente
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-neutral-950/80 via-neutral-950/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-[9svh] z-10 md:bottom-8">
              <div className="mx-auto w-full max-w-[calc(1400px+4rem)] px-6 normal-case tracking-normal md:px-8">{heroOverlay}</div>
            </div>
          </section>
        )}

        {/* Property Info Section: 80% description + features, 20% price, agent and map (stacked below lg). */}
        <section className="relative z-20 -mt-[6svh] mx-auto w-full max-w-[calc(1400px+4rem)] rounded-t-xl bg-surface px-6 pb-24 pt-10 sm:mt-0 sm:rounded-none sm:pb-32 md:px-8 md:pt-32">
          <div className="grid gap-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] xl:grid-cols-[minmax(0,4fr)_minmax(0,1fr)]">
            {/* Left: specs, description, features and amenities */}
            <div className="min-w-0">
              <ul className="mb-8 grid max-w-md grid-cols-2 gap-x-6 gap-y-3 text-sm text-ink dark:text-white/90">
                {specs.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-2">
                    <Icon className="size-4 text-blue-800 dark:text-blue-100" aria-hidden />
                    {text}
                  </li>
                ))}
              </ul>
              <p className="text-xs uppercase tracking-luxury text-ink-muted dark:text-white/75">
                Descripción
              </p>
              <p className="mt-6 max-w-prose text-base leading-relaxed text-ink-muted dark:text-white/75">
                {description}
              </p>

              <div className="mt-24 grid gap-12 sm:grid-cols-2">
                <div>
                  <h2 className="font-display text-2xl font-normal tracking-tight text-ink dark:text-white sm:text-3xl">
                    Características
                  </h2>
                  <ul className="mt-6 space-y-3">
                    {features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-base text-ink-muted dark:text-white/75"
                      >
                        <span className="mt-1.5 size-2 rounded-full bg-blue-800 dark:bg-blue-100 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-normal tracking-tight text-ink dark:text-white sm:text-3xl">
                    Amenities
                  </h2>
                  <ul className="mt-6 space-y-3">
                    {amenities.map((amenity) => (
                      <li
                        key={amenity}
                        className="flex items-start gap-3 text-base text-ink-muted dark:text-white/75"
                      >
                        <span className="mt-1.5 size-2 rounded-full bg-blue-800 dark:bg-blue-100 flex-shrink-0" />
                        {amenity}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right: price, agent contact and map */}
            <aside aria-label="Precio, contacto y ubicación" className="min-w-0">
              <div>
                <p className="text-xs uppercase tracking-luxury text-ink-muted dark:text-white/75">Precio</p>
                <p className="mt-2 font-display text-3xl text-ink dark:text-white">
                  {property.priceText || `US$ ${property.price.toLocaleString("es-UY")}`}
                </p>
                {property.commonExpenses !== undefined || property.annualTaxes !== undefined ? (
                  <dl className="mt-4 divide-y divide-hairline border-y border-hairline text-sm dark:divide-white/10 dark:border-white/10">
                    {property.commonExpenses !== undefined ? (
                      <div className="flex items-baseline justify-between gap-3 py-3">
                        <dt className="text-ink-muted dark:text-white/75">Gastos comunes (mensual)</dt>
                        <dd className="shrink-0 text-ink dark:text-white">US$ {property.commonExpenses.toLocaleString("es-UY")}</dd>
                      </div>
                    ) : null}
                    {property.annualTaxes !== undefined ? (
                      <div className="flex items-baseline justify-between gap-3 py-3">
                        <dt className="text-ink-muted dark:text-white/75">Impuestos (anual)</dt>
                        <dd className="shrink-0 text-ink dark:text-white">US$ {property.annualTaxes.toLocaleString("es-UY")}</dd>
                      </div>
                    ) : null}
                  </dl>
                ) : (
                  <p className="mt-3 text-sm text-ink-muted dark:text-white/75">
                    Consultá por gastos comunes e impuestos con un asesor.
                  </p>
                )}
              </div>

              <AgentCard
                name={config.agency.name}
                logos={brandLogos(config.agency)}
                whatsapp={config.whatsapp.primary.number}
                phone={config.contact.phones[0] ?? ""}
                propertyId={property.id}
                propertyTitle={property.title}
              >
                <PropertyInquiryActions propertyId={property.id} propertyTitle={property.title} />
              </AgentCard>

              <div className="mt-8">
                <h2 className="font-display text-2xl font-normal tracking-tight text-ink dark:text-white">
                  Ubicación
                </h2>
                <p className="mt-3 flex items-start gap-2 text-sm text-ink-muted dark:text-white/75">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-blue-800 dark:text-blue-100" aria-hidden />
                  <span>{property.zone}, Maldonado</span>
                </p>
                <iframe
                  title={`Mapa de la zona ${property.zone}`}
                  src={`https://maps.google.com/maps?q=${center.lat},${center.lng}&z=13&output=embed`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="mt-4 aspect-[4/3] w-full border border-hairline lg:aspect-square dark:border-white/10"
                />
                <p className="mt-2 text-xs text-ink-muted dark:text-white/60">
                  Ubicación aproximada de la zona.
                </p>
              </div>
            </aside>
          </div>
        </section>

        <AlternativeProperties all={allProperties} current={property} />
      </main>

      <SiteFooter />
      {isAgentEnabled(config) ? (
        <AGenteConcierge whatsapp={whatsapp} property={{ id: property.id, title: property.title }} />
      ) : null}
    </>
  );
}
