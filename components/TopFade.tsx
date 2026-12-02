/**
 * White fade at the top of every hero image, so the transparent top nav (logo, links, icons) and the
 * phone status bar stay readable over any photo. Place inside a `relative` hero; it sits above the
 * photo and below the content.
 */
export function TopFade() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-[4] h-[calc(12rem+env(safe-area-inset-top))] bg-gradient-to-b from-white/95 via-white/65 via-40% to-transparent md:h-44"
    />
  );
}
