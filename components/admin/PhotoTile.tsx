"use client";

import { Pencil } from "lucide-react";
import { viewStyle, type ImageMeta } from "@/lib/image-meta";

/** Gallery thumbnail: click to open the editor with this photo loaded. */
export function PhotoTile({ url, index, meta, onEdit }: { url: string; index: number; meta: ImageMeta | undefined; onEdit: () => void }) {
  return (
    <button
      type="button"
      onClick={onEdit}
      aria-label={`Editar encuadre de la foto ${index + 1}`}
      className="group relative block aspect-[4/3] w-full overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-admin-accent"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary admin-supplied host */}
      <img src={url} alt="" draggable={false} className="absolute inset-0 size-full object-cover" style={viewStyle(meta, "desktop-landscape")} />
      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-caption text-white transition-colors group-hover:bg-black/80">
        <Pencil className="size-3" aria-hidden /> Editar
      </span>
    </button>
  );
}
