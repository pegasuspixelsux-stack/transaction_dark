"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Grid3x3, Monitor, Smartphone, Tablet, X } from "lucide-react";
import {
  MAX_ZOOM,
  MIN_ZOOM,
  VIEW_KEYS,
  resolveView,
  viewStyle,
  type ImageDevice,
  type ImageMeta,
  type ImageView,
  type Orientation,
  type ViewKey,
} from "@/lib/image-meta";

const DEVICES: { device: ImageDevice; label: string; icon: ReactNode }[] = [
  { device: "mobile", label: "Móvil", icon: <Smartphone className="size-4" aria-hidden /> },
  { device: "tablet", label: "Tablet", icon: <Tablet className="size-4" aria-hidden /> },
  { device: "desktop", label: "Escritorio", icon: <Monitor className="size-4" aria-hidden /> },
];
const ORIENTATION_LABEL: Record<Orientation, string> = { portrait: "Vertical", landscape: "Horizontal" };
/** Frame shape per screen. Portrait frames are sized by height, landscape ones by width. */
const FRAME: Record<ViewKey, string> = {
  "mobile-portrait": "h-72 aspect-[9/16]",
  "mobile-landscape": "w-72 aspect-[16/9]",
  "tablet-portrait": "h-72 aspect-[3/4]",
  "tablet-landscape": "w-72 aspect-[4/3]",
  "desktop-portrait": "h-72 aspect-[9/16]",
  "desktop-landscape": "w-72 aspect-[16/9]",
};
const clamp = (n: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));

interface Props {
  photos: string[];
  index: number;
  meta: (url: string) => ImageMeta | undefined;
  onChange: (url: string, meta: ImageMeta) => void;
  onIndex: (index: number) => void;
  onClose: () => void;
}

/** The one editor for every photo: set zoom, focal point and visibility for each screen and orientation. */
export function PhotoEditorModal({ photos, index, meta, onChange, onIndex, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const [grid, setGrid] = useState(true);
  const url = photos[index];
  const current = meta(url);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation(); // don't also close the property dialog behind
        onClose();
      }
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey, true);
    };
  }, [onClose]);

  const patch = (key: ViewKey, change: Partial<ImageView> | null) => {
    const views = { ...current?.views };
    if (change === null) {
      // Reset framing but keep whether the screen is published.
      const shown = views[key]?.shown;
      if (shown === undefined) delete views[key];
      else views[key] = { shown };
    } else {
      views[key] = { ...views[key], ...change };
    }
    onChange(url, { views });
  };

  function toggleShown(key: ViewKey) {
    const shown = resolveView(current, key).shown;
    // An image must be published on at least one screen.
    if (shown && VIEW_KEYS.filter((k) => resolveView(current, k).shown).length === 1) return;
    patch(key, { shown: shown ? false : undefined });
  }

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`Editar foto ${index + 1}`} className="fixed inset-0 z-[200] flex flex-col bg-admin-surface text-admin-ink">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-admin-line px-6 py-3">
        <div className="flex items-center gap-2">
          <button type="button" disabled={index === 0} onClick={() => onIndex(index - 1)} aria-label="Foto anterior" className="inline-flex size-11 items-center justify-center rounded-xl border border-admin-line transition-colors hover:bg-admin-line/40 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-accent">
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <p className="min-w-28 text-center text-sm">Foto {index + 1} de {photos.length}</p>
          <button type="button" disabled={index === photos.length - 1} onClick={() => onIndex(index + 1)} aria-label="Foto siguiente" className="inline-flex size-11 items-center justify-center rounded-xl border border-admin-line transition-colors hover:bg-admin-line/40 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-accent">
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={grid}
            onClick={() => setGrid((g) => !g)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-accent ${grid ? "border-admin-ink bg-admin-ink text-white" : "border-admin-line hover:bg-admin-line/40"}`}
          >
            <Grid3x3 className="size-4" aria-hidden /> Cuadrícula
          </button>
          <button ref={closeRef} type="button" onClick={onClose} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-admin-ink px-5 text-sm text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-accent">
            <X className="size-4" aria-hidden /> Listo
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-6 py-6">
        <p className="mx-auto mb-5 max-w-5xl text-sm text-admin-muted">
          Arrastrá la imagen dentro de cada pantalla para elegir el punto focal y usá el control para acercar o alejar. Cada pantalla se publica por separado.
        </p>
        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-3">
          {DEVICES.map(({ device, label, icon }) => (
            <div key={device} className="space-y-6">
              <h3 className="flex items-center gap-2 text-sm font-medium">{icon} {label}</h3>
              {(["landscape", "portrait"] as const).map((o) => {
                const key = `${device}-${o}` as ViewKey;
                return (
                  <Frame
                    key={key}
                    url={url}
                    label={ORIENTATION_LABEL[o]}
                    viewKey={key}
                    meta={current}
                    grid={grid}
                    onFocal={(x, y) => patch(key, { x: Math.round(clamp(x)), y: Math.round(clamp(y)) })}
                    onZoom={(zoom) => patch(key, { zoom })}
                    onReset={() => patch(key, null)}
                    onToggle={() => toggleShown(key)}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function Frame({
  url, label, viewKey, meta, grid, onFocal, onZoom, onReset, onToggle,
}: {
  url: string;
  label: string;
  viewKey: ViewKey;
  meta: ImageMeta | undefined;
  grid: boolean;
  onFocal: (x: number, y: number) => void;
  onZoom: (zoom: number) => void;
  onReset: () => void;
  onToggle: () => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const { x, y, zoom, shown } = resolveView(meta, viewKey);
  const changed = x !== 50 || y !== 50 || zoom !== 1;

  function onDown(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, x, y };
    setDragging(true);
  }
  function onMove(e: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    const box = boxRef.current;
    if (!start || !box) return;
    const r = box.getBoundingClientRect();
    // Dragging the picture right reveals more of its left side, so the focal % goes down.
    onFocal(start.x - ((e.clientX - start.px) / r.width) * 100, start.y - ((e.clientY - start.py) / r.height) * 100);
  }
  function onUp() {
    drag.current = null;
    setDragging(false);
  }
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const step = e.shiftKey ? 10 : 2;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const delta = d[e.key];
    if (!delta) return;
    e.preventDefault();
    onFocal(x + delta[0], y + delta[1]);
  }

  return (
    <figure className="m-0">
      <figcaption className="mb-1.5 text-xs text-admin-muted">{label}</figcaption>
      <div
        ref={boxRef}
        role="group"
        tabIndex={shown ? 0 : -1}
        aria-label={`${label}: punto focal ${x}% horizontal, ${y}% vertical. Usá las flechas para moverlo.`}
        onPointerDown={shown ? onDown : undefined}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
        className={`relative touch-none select-none overflow-hidden rounded-lg border border-admin-line bg-admin-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-accent ${FRAME[viewKey]} ${shown ? (dragging ? "cursor-grabbing" : "cursor-grab") : ""}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary admin-supplied host */}
        <img src={url} alt="" draggable={false} className={`absolute inset-0 size-full object-cover ${shown ? "" : "opacity-20 grayscale"}`} style={viewStyle(meta, viewKey)} />
        {grid && shown ? (
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div className="absolute inset-y-0 left-1/3 w-px bg-white/60" />
            <div className="absolute inset-y-0 left-2/3 w-px bg-white/60" />
            <div className="absolute inset-x-0 top-1/3 h-px bg-white/60" />
            <div className="absolute inset-x-0 top-2/3 h-px bg-white/60" />
          </div>
        ) : null}
        {shown ? null : <span className="pointer-events-none absolute inset-0 flex items-center justify-center px-2 text-center text-xs text-white">No se publica</span>}
      </div>
      <div className="mt-2 flex items-center gap-2">
        <label className="flex min-h-11 flex-1 items-center gap-2 text-xs text-admin-muted">
          <span className="sr-only">Zoom {label}</span>
          <span aria-hidden>−</span>
          <input
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={0.05}
            value={zoom}
            disabled={!shown}
            onChange={(e) => onZoom(Number(e.target.value))}
            aria-valuetext={`${Math.round(zoom * 100)}%`}
            className="min-w-0 flex-1 accent-slate-900"
          />
          <span aria-hidden>+</span>
          <span className="w-10 text-right tabular-nums">{Math.round(zoom * 100)}%</span>
        </label>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          role="switch"
          aria-checked={shown}
          onClick={onToggle}
          className={`inline-flex min-h-11 items-center rounded-lg border px-3 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-accent ${shown ? "border-admin-ink bg-admin-ink text-white" : "border-admin-line text-admin-muted hover:text-admin-ink"}`}
        >
          {shown ? "Publicada" : "Oculta"}
        </button>
        {changed ? (
          <button type="button" onClick={onReset} className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs underline">
            Restablecer
          </button>
        ) : null}
      </div>
    </figure>
  );
}
