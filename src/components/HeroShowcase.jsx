import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Crop, Minimize2, Stamp } from 'lucide-react';

const STAGES = [
  {
    id: 'compress',
    label: 'Compress',
    icon: Minimize2,
    meta: '2.4 MB → 380 KB (-84%)',
    slug: 'compress',
  },
  {
    id: 'crop',
    label: 'Crop & Resize',
    icon: Crop,
    meta: '1200 × 800 → 1080 × 1080 px',
    slug: 'crop',
  },
  {
    id: 'watermark',
    label: 'Watermark',
    icon: Stamp,
    meta: 'Watermarked · © PixelDesk',
    slug: 'watermark',
  },
];

const WATERMARK_STYLES = [
  { id: 'center', label: 'Center' },
  { id: 'tiled', label: 'Tiled' },
  { id: 'corner', label: 'Bottom Right' },
];

export default function HeroShowcase({ onNavigate }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [wmIndex, setWmIndex] = useState(0);

  useEffect(() => {
    if (!autoPlay) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STAGES.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const current = STAGES[activeIndex];

  // Cycle through Center -> Tiled -> Bottom Right while Watermark stage is active
  useEffect(() => {
    if (current.id !== 'watermark') {
      setWmIndex(0);
      return;
    }
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const wmTimer = setInterval(() => {
      setWmIndex((prev) => (prev + 1) % WATERMARK_STYLES.length);
    }, 1200);
    return () => clearInterval(wmTimer);
  }, [current.id]);

  const activeWm = WATERMARK_STYLES[wmIndex];
  const headerMeta =
    current.id === 'watermark' ? `Watermark · ${activeWm.label}` : current.meta;

  return (
    <div className="space-y-3">
      {/* Single Clean Studio Frame */}
      <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white/90 shadow-xl shadow-zinc-900/5 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/90 dark:shadow-black/40">
        {/* Minimal Editor Header Bar */}
        <div className="flex items-center justify-between border-b border-stone-200/80 px-4 py-2.5 text-xs dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-stone-300 dark:bg-zinc-700" />
            <span className="font-medium text-zinc-700 dark:text-zinc-300">demo-photo.jpg</span>
          </div>
          <span className="font-medium text-emerald-600 dark:text-emerald-400">{headerMeta}</span>
        </div>

        {/* Clean Photo Stage */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100 dark:bg-zinc-950">
          <img
            src="/images/demo-photo.jpg"
            alt="Classic camera overlooking a sunlit coastal road demonstrating live browser image editing"
            className={`h-full w-full object-cover transition-transform duration-700 ease-out dark:brightness-[0.86] dark:contrast-[1.06] ${
              current.id === 'crop' ? 'scale-[1.05]' : 'scale-100'
            }`}
          />

          {/* Stage: Crop & Resize */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-7 transition-all duration-500 ${
              current.id === 'crop' ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
            }`}
          >
            <div className="absolute inset-0 border border-white/80 shadow-[0_0_0_9999px_rgba(9,9,11,0.32)]" />
            <div className="absolute inset-y-0 left-1/3 w-px bg-white/35" />
            <div className="absolute inset-y-0 left-2/3 w-px bg-white/35" />
            <div className="absolute inset-x-0 top-1/3 h-px bg-white/35" />
            <div className="absolute inset-x-0 top-2/3 h-px bg-white/35" />
            <span className="absolute -left-0.5 -top-0.5 h-4 w-4 border-l-2 border-t-2 border-blue-500" />
            <span className="absolute -right-0.5 -top-0.5 h-4 w-4 border-r-2 border-t-2 border-blue-500" />
            <span className="absolute -bottom-0.5 -left-0.5 h-4 w-4 border-b-2 border-l-2 border-blue-500" />
            <span className="absolute -bottom-0.5 -right-0.5 h-4 w-4 border-b-2 border-r-2 border-blue-500" />
          </div>

          {/* Stage: Compress — Animated Sweep + Badge */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-300 ${
              current.id === 'compress' ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="animate-compress-sweep absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-emerald-400/25 to-transparent">
              <div className="ml-auto h-full w-0.5 bg-emerald-400/80 shadow-[0_0_12px_rgba(52,211,153,0.8)]" />
            </div>
          </div>

          <div
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-3.5 left-3.5 flex items-center gap-1.5 rounded-lg bg-zinc-950/75 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md transition-all duration-400 ${
              current.id === 'compress' ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <span>WebP · 84% smaller</span>
          </div>

          {/* Stage: Watermark — Cycles Center, Tiled, and Bottom Right */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
              current.id === 'watermark' ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {/* Center Watermark */}
            <div
              className={`absolute inset-0 flex items-center justify-center transition-all duration-400 ${
                activeWm.id === 'center' ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
              }`}
            >
              <span className="-rotate-12 select-none text-2xl font-bold tracking-wider text-white/85 drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)] sm:text-3xl">
                © PixelDesk
              </span>
            </div>

            {/* Tiled Watermark Grid */}
            <div
              className={`absolute inset-0 grid grid-cols-3 grid-rows-3 place-items-center transition-opacity duration-400 ${
                activeWm.id === 'tiled' ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {Array.from({ length: 9 }).map((_, i) => (
                <span
                  key={i}
                  className="-rotate-18 select-none text-xs font-semibold tracking-wide text-white/65 drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)] sm:text-sm"
                >
                  © PixelDesk
                </span>
              ))}
            </div>

            {/* Bottom-Right Corner Watermark */}
            <div
              className={`absolute bottom-4 right-4 transition-all duration-400 ${
                activeWm.id === 'corner' ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
              }`}
            >
              <span className="select-none text-sm font-semibold tracking-wide text-white/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] sm:text-base">
                © PixelDesk
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const active = idx === activeIndex;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setActiveIndex(idx);
                }}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'bg-white/80 text-zinc-700 ring-1 ring-stone-200 hover:bg-white dark:bg-zinc-900/80 dark:text-zinc-300 dark:ring-zinc-800 dark:hover:bg-zinc-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {stage.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onNavigate(`/tool/${current.slug}`)}
          className="inline-flex min-h-[36px] items-center gap-1 px-1 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          Open tool
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
