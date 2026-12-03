export function WatermarkIcon() {
  return (
    <div
      aria-hidden
      data-watermark
      className="flex items-center justify-center gap-2 px-3 opacity-25 sm:gap-8"
    >
      <div className="flex size-[clamp(2rem,10vw,2.5rem)] shrink-0 items-center justify-center rounded-full border-[3px] border-white text-[clamp(1.25rem,6vw,1.5rem)] font-bold text-white sm:size-24 sm:text-6xl lg:size-32 lg:text-7xl">
        T
      </div>
      <span className="text-[clamp(1.125rem,6.2vw,1.5rem)] font-normal uppercase tracking-wordmark text-white sm:text-7xl lg:text-8xl">
        Transaction
      </span>
    </div>
  );
}
