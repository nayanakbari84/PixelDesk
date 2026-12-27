import { useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, Check, Search } from 'lucide-react';
import HeroShowcase from '../components/HeroShowcase';
import ToolIcon from '../components/ToolIcon';
import { TOOL_CATEGORIES, TOOLS, UPCOMING_SERVER_TOOLS } from '../tools/registry';

const ACCENT_CLASSES = {
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400',
  sky: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
  teal: 'bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400',
  rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400',
  orange: 'bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400',
  slate: 'bg-stone-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
};

export default function HomePage({ onNavigate }) {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const matchesCat = category === 'all' || tool.category === category;
      const matchesQuery =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [category, query]);

  return (
    <div className="space-y-14 sm:space-y-16">
      {/* Open Split Hero (No Box-in-Box) */}
      <section className="relative z-10 grid items-center gap-10 pt-2 sm:pt-4 lg:grid-cols-12 lg:gap-12">
        {/* Left: Direct Copy & Actions */}
        <div className="space-y-7 lg:col-span-6">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl lg:text-[54px] lg:leading-[1.1] dark:text-zinc-50">
              Edit and optimize images privately in your browser.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
              Compress, resize, crop, watermark, and convert photos right in your browser. Built for
              quick everyday work on mobile and desktop.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-row sm:gap-3">
            <a
              href="#all-tools"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-blue-600 px-3 py-2 text-[13px] font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700 sm:min-h-[44px] sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm"
            >
              Explore tools
              <ArrowDown className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => onNavigate('/tool/compress')}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-300/90 bg-white/90 px-3 py-2 text-[13px] font-semibold text-zinc-800 backdrop-blur-md transition-colors hover:bg-white sm:min-h-[44px] sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <span className="sm:hidden">Compress</span>
              <span className="hidden sm:inline">Compress an image</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-blue-600 sm:h-4 sm:w-4 dark:text-blue-400" aria-hidden="true" />
            </button>
          </div>

          <ul className="flex flex-wrap items-center gap-x-7 gap-y-3 pt-1 text-base font-medium text-zinc-700 dark:text-zinc-300">
            <li className="flex items-center gap-2">
              <Check className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Stays on your device
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              PNG, JPEG &amp; WebP
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Batch ZIP download
            </li>
          </ul>
        </div>

        {/* Right: Animated Interactive Concept Showcase */}
        <div className="lg:col-span-6 lg:pl-4">
          <HeroShowcase onNavigate={onNavigate} />
        </div>
      </section>

      {/* Tools Grid Section */}
      <section id="all-tools" className="relative z-10 scroll-mt-24 space-y-5">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-zinc-900 sm:text-2xl dark:text-zinc-100">
                Image Tools
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Choose a tool to open its workspace.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tools..."
                aria-label="Search image tools"
                className="min-h-[42px] w-full rounded-xl border border-slate-300/90 bg-white py-2 pl-9 pr-3 text-base text-zinc-900 shadow-xs placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:shadow-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {TOOL_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    active
                      ? 'bg-zinc-900 text-white shadow-xs dark:bg-zinc-100 dark:text-zinc-900'
                      : 'border border-slate-300/80 bg-white text-zinc-700 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-slate-400 hover:bg-slate-50 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:shadow-none dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredTools.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white py-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">No tools match "{query}".</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="mt-2 text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Show all tools
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
            {filteredTools.map((tool) => (
              <a
                key={tool.slug}
                href={`/tool/${tool.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/tool/${tool.slug}`);
                }}
                className="group flex aspect-square flex-col justify-between rounded-xl border border-slate-200/95 bg-white p-3.5 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.08)] transition-all hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md hover:shadow-blue-950/8 sm:aspect-auto sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/95 dark:shadow-none dark:hover:border-blue-500/60"
              >
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${
                        ACCENT_CLASSES[tool.accent] || ACCENT_CLASSES.blue
                      }`}
                    >
                      <ToolIcon name={tool.icon} className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    {tool.batch && (
                      <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 sm:px-2 sm:text-[11px] dark:bg-zinc-800 dark:text-zinc-400">
                        Batch
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2.5 text-sm font-semibold leading-snug text-zinc-900 group-hover:text-blue-600 sm:mt-4 sm:text-base dark:text-zinc-100 dark:group-hover:text-blue-400">
                    {tool.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-600 sm:mt-1.5 sm:line-clamp-none sm:text-sm dark:text-zinc-400">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-2 flex items-center gap-1 text-xs font-medium text-blue-600 sm:mt-4 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 dark:text-blue-400">
                  <span>Open</span>
                  <span className="hidden sm:inline">tool</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Future Server-Side Tools */}
      <section className="relative z-10 border-t border-stone-200 pt-8 dark:border-zinc-800">
        <div className="mb-4">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Coming next (Server-powered)
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Tools that require server processing will be added here later.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {UPCOMING_SERVER_TOOLS.map((item) => (
            <div
              key={item.slug}
              className="flex aspect-square flex-col justify-between rounded-xl border border-dashed border-stone-300 bg-stone-100/50 p-3.5 sm:aspect-auto sm:p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-zinc-600 ring-1 ring-stone-200 dark:bg-zinc-800 dark:text-zinc-400 dark:ring-zinc-700">
                  <ToolIcon name={item.icon} className="h-4 w-4" />
                </div>
                <span className="rounded bg-stone-200/80 px-2 py-0.5 text-[10px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                  Planned
                </span>
              </div>
              <h3 className="mt-3 text-sm font-medium text-zinc-800 dark:text-zinc-200">
                {item.name}
              </h3>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{item.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
