import { ContactForm } from "@/components/ContactForm";
import { getSiteConfig, telHref, waNumber } from "@/lib/server/public-config";

const focusRing =
  "focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink ";


export async function Contact() {
  const config = await getSiteConfig();
  return (
    <section id="contacto" className="relative z-[47] -mt-8 scroll-mt-[calc(5rem+env(safe-area-inset-top))] rounded-t-[2rem] border-hairline bg-surface-raised sm:mt-0 sm:rounded-none sm:border-t">
      <div className="container-page py-12 sm:py-32">
        <div className="grid gap-6 sm:gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left — contact info */}
          <div className="px-3 sm:px-0">
            <h2 className="max-w-md font-display text-3xl font-normal tracking-tight text-ink sm:text-4xl">
              Conversemos sobre su próxima propiedad
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-ink-muted">
              Agende una visita privada o reciba nuestra cartera completa.
            </p>
            <dl className="mt-5 space-y-3 sm:mt-10 sm:space-y-6">
              <div>
                <dt className="text-xs uppercase tracking-luxury text-ink-muted">Email</dt>
                <dd className="mt-1 text-sm">
                  <a href={`mailto:${config.contact.emails[0]}`} className={`transition-colors hover:text-ink ${focusRing}`}>
                    {config.contact.emails[0]}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-luxury text-ink-muted">Teléfono</dt>
                <dd className="mt-1 text-sm">
                  <a href={telHref(config.contact.phones[0])} className={`transition-colors hover:text-ink ${focusRing}`}>
                    {config.contact.phones[0]}
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          {/* Right — enquiry form */}
          <ContactForm whatsapp={waNumber(config.whatsapp.primary.number)} />
        </div>
      </div>
    </section>
  );
}
