"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Monitor, Move, Smartphone, Tablet } from "lucide-react";
import { IMAGE_DEVICES, focalPosition, type ImageDevice, type ImageMeta } from "@/lib/image-meta";

const DEVICE_LABEL: Record<ImageDevice, string> = { mobile: "Móvil", tablet: "Tablet", desktop: "Escritorio" };
const DEVICE_ICON = { mobile: Smartphone, tablet: Tablet, desktop: Monitor } as const;
const clamp = (n: number) => Math.min(100, Math.max(0, n));

interface PhotoTileProps {
  url: string;
  index: number;
  meta: ImageMeta | undefined;
  onChange: (meta: ImageMeta) => void;
  /** Called when the admin touches the photo, so the preview follows it. */
  onSelect?: () => void;
}

/** One gallery photo: drag the image inside its box to set the focal point, and pick the devices it shows on. */
export function PhotoTile({ url, index, meta, onChange, onSelect }: PhotoTileProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const x = meta?.x ?? 50;
  const y = meta?.y ?? 50;
  const devices = meta?.devices ?? IMAGE_DEVICES;
  const moved = x !== 50 || y !== 50;

  const setFocal = (nx: number, ny: number) => onChange({ ...meta, x: clamp(Math.round(nx)), y: clamp(Math.round(ny)) });

  function onDown(e: PointerEvent<HTMLDivElement>) {
    onSelect?.();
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
    setFocal(start.x - ((e.clientX - start.px) / r.width) * 100, start.y - ((e.clientY - start.py) / r.height) * 100);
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
    setFocal(x + delta[0], y + delta[1]);
  }

  function toggle(device: ImageDevice) {
    const next = devices.includes(device) ? devices.filter((d) => d !== device) : [...devices, device];
    if (next.length === 0) return; // an image must show somewhere
    onChange({ ...meta, devices: next.length === IMAGE_DEVICES.length ? undefined : IMAGE_DEVICES.filter((d) => next.includes(d)) });
  }

  return (
    <>
      <div
        ref={boxRef}
        role="group"
        tabIndex={0}
        aria-label={`Foto ${index + 1}: punto focal ${x}% horizontal, ${y}% vertical. Usá las flechas para moverla.`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
        onFocus={onSelect}
        className={`relative aspect-[4/3] w-full touch-none select-none overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-admin-accent ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- arbitrary admin-supplied host */}
        <img src={url} alt="" draggable={false} className="absolute inset-0 size-full object-cover" style={{ objectPosition: focalPosition(meta) }} />
        <span className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-caption text-white">
          <Move className="size-3" aria-hidden /> Arrastrá para encuadrar
        </span>
      </div>
      <div className="flex items-center gap-1 px-1.5 pt-1.5">
        {IMAGE_DEVICES.map((device) => {
          const Icon = DEVICE_ICON[device];
          const on = devices.includes(device);
          return (
            <button
              key={device}
              type="button"
              role="switch"
              aria-checked={on}
              aria-label={`Mostrar foto ${index + 1} en ${DEVICE_LABEL[device]}`}
              title={`${DEVICE_LABEL[device]}: ${on ? "visible" : "oculta"}`}
              onClick={() => toggle(device)}
              className={`inline-flex size-11 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-accent ${
                on ? "border-admin-ink bg-admin-ink text-white" : "border-admin-line text-admin-muted hover:text-admin-ink"
              }`}
            >
              <Icon className="size-4" aria-hidden />
            </button>
          );
        })}
        {moved ? (
          <button type="button" onClick={() => onChange({ ...meta, x: undefined, y: undefined })} className="ml-auto inline-flex min-h-11 items-center rounded-lg px-2 text-xs underline">
            Centrar
          </button>
        ) : null}
      </div>
    </>
  );
}
