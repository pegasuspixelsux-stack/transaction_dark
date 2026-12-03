import { Monitor, Smartphone, Tablet } from "lucide-react";
import { focalPosition, isShownOn, type ImageDevice, type ImageMeta } from "@/lib/image-meta";

const FRAMES: { device: ImageDevice; label: string; icon: typeof Monitor; frame: string }[] = [
  { device: "mobile", label: "Móvil", icon: Smartphone, frame: "w-24 aspect-[9/16]" },
  { device: "tablet", label: "Tablet", icon: Tablet, frame: "w-40 aspect-[4/3]" },
  { device: "desktop", label: "Escritorio", icon: Monitor, frame: "w-56 aspect-video" },
];

/** How one photo is cropped in each format, live as the focal point and device choices change. */
export function PhotoPreview({ url, index, meta }: { url: string; index: number; meta: ImageMeta | undefined }) {
  return (
    <section aria-label={`Vista previa de la foto ${index + 1}`} className="mt-4 rounded-xl border border-admin-line p-3">
      <p className="mb-3 text-footnote font-medium text-admin-ink">
        Vista previa · foto {index + 1}
        <span className="ml-2 font-normal text-admin-muted">Elegí otra foto tocándola.</span>
      </p>
      <div className="flex flex-wrap items-end gap-4">
        {FRAMES.map(({ device, label, icon: Icon, frame }) => {
          const shown = isShownOn(meta, device);
          return (
            <figure key={device} className="m-0">
              <div className={`relative overflow-hidden rounded-lg border border-admin-line bg-admin-ink ${frame}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary admin-supplied host */}
                <img
                  src={url}
                  alt=""
                  draggable={false}
                  className={`absolute inset-0 size-full object-cover ${shown ? "" : "opacity-20 grayscale"}`}
                  style={{ objectPosition: focalPosition(meta) }}
                />
                {shown ? null : (
                  <span className="absolute inset-0 flex items-center justify-center px-2 text-center text-caption text-white">No se muestra</span>
                )}
              </div>
              <figcaption className="mt-1.5 flex items-center gap-1 text-xs text-admin-muted">
                <Icon className="size-3.5" aria-hidden /> {label}
              </figcaption>
            </figure>
          );
        })}
      </div>
    </section>
  );
}
