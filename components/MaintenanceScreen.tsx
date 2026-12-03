import Image from "next/image";
import { cn } from "@/lib/utils";

/** What visitors see while maintenance mode is on. Also used as the live preview in the dashboard. */
export function MaintenanceScreen({
  name,
  logoUrl,
  message,
  contained = false,
}: {
  name: string;
  logoUrl?: string;
  message: string;
  /** Preview mode: fits inside a box instead of filling the screen. */
  contained?: boolean;
}) {
  return (
    <main
      className={cn(
        "flex flex-col items-center justify-center bg-surface px-6 text-center text-ink",
        contained ? "min-h-80 rounded-xl py-12" : "min-h-dvh",
      )}
    >
      {logoUrl ? (
        <Image src={logoUrl} alt={name} width={160} height={48} className="mb-10 h-12 w-auto object-contain" />
      ) : (
        <p className="mb-10 text-xs uppercase tracking-wordmark">{name}</p>
      )}
      <p className="mb-4 text-xs uppercase tracking-luxury text-ink-muted">Sitio en mantenimiento</p>
      <h1 className="font-display text-4xl font-normal tracking-tight sm:text-5xl">
        Volvemos <em>muy pronto</em>
      </h1>
      <p className="mt-6 max-w-md whitespace-pre-line text-base font-light text-ink-muted">{message}</p>
    </main>
  );
}
