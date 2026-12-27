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
      <section className="relative z-10 grid items-center gap-8 pt-2 sm:pt-4 lg:grid-cols-12 lg:gap-12">
        {/* Left: Direct Copy & Actions */}
        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-3">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl lg:text-[42px] lg:leading-[1.15] dark:text-zinc-50">
              Edit and optimize images without uploading them.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              Compress, resize, crop, watermark, and convert photos right in your browser. Built for
              quick everyday work on mobile and desktop.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href="#all-tools"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
            >
              Explore tools
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => onNavigate('/tool/compress')}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-stone-200/90 bg-white/80 px-5 py-2.5 text-sm font-semibold text-zinc-800 backdrop-blur-md transition-colors hover:bg-white dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              Compress an image
              <ArrowRight className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            </button>
          </div>

          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
            <li className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              No file uploads
            </li>
            <li className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              PNG, JPEG &amp; WebP
            </li>
            <li className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Batch ZIP download
            </li>
          </ul>
        </div>

        {/* Right: Animated Interactive Concept Showcase */}
        <div className="lg:col-span-6">
          <HeroShowcase onNavigate={onNavigate} />
        </div>
      </section>

      {/* Tools Grid Section */}
      <section id="all-tools" className="relative z-10 scroll-mt-20 space-y-5">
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
                className="min-h-[42px] w-full rounded-xl border border-stone-200 bg-white py-2 pl-9 pr-3 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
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
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'border border-stone-200 bg-white text-zinc-600 hover:bg-stone-100 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => (
              <a
                key={tool.slug}
                href={`/tool/${tool.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/tool/${tool.slug}`);
                }}
                className="group flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 transition-all hover:border-blue-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-500/60"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                        ACCENT_CLASSES[tool.accent] || ACCENT_CLASSES.blue
                      }`}
                    >
                      <ToolIcon name={tool.icon} className="h-5 w-5" />
                    </div>
                    {tool.batch && (
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                        Batch
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-base font-semibold text-zinc-900 group-hover:text-blue-600 dark:text-zinc-100 dark:group-hover:text-blue-400">
                    {tool.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-1 text-xs font-medium text-blue-600 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 dark:text-blue-400">
                  <span>Open tool</span>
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

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {UPCOMING_SERVER_TOOLS.map((item) => (
            <div
              key={item.slug}
              className="rounded-xl border border-dashed border-stone-300 bg-stone-100/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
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
