import { useEffect, useState } from 'react';
import { Image as ImageIcon, Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react';

const QUICK_LINKS = [
  { label: 'All Tools', path: '/' },
  { label: 'Compress', path: '/tool/compress' },
  { label: 'Resize', path: '/tool/resize' },
  { label: 'Convert', path: '/tool/convert' },
  { label: 'Watermark', path: '/tool/watermark' },
  { label: 'Crop', path: '/tool/crop' },
];

export default function Navbar({ currentPath, onNavigate, theme, onToggleTheme }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 24 : false
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (e, path) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(path);
  };

  const showBar = scrolled || mobileOpen;

  return (
    <header className="fixed left-0 right-0 top-0 z-30">
      {/* Dedicated frosted backdrop layer: fades smoothly via opacity instead of snapping backdrop-filter */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 border-b border-stone-200/80 bg-white/85 shadow-sm shadow-zinc-900/5 backdrop-blur-md transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-zinc-800 dark:bg-zinc-950/85 dark:shadow-black/25 ${
          showBar ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className={`mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-6 lg:px-8 ${
          scrolled ? 'h-16 sm:h-[72px]' : 'h-[72px] sm:h-[88px]'
        }`}
      >
        <a
          href="/"
          onClick={(e) => handleNav(e, '/')}
          className="flex items-center gap-3 text-zinc-900 transition-opacity hover:opacity-90 dark:text-zinc-100"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/25 sm:h-11 sm:w-11">
            <ImageIcon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold tracking-tight sm:text-xl">PixelDesk</span>
        </a>

        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Primary">
          {QUICK_LINKS.map((item) => {
            const active = currentPath === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleNav(e, item.path)}
                className={`rounded-lg px-3.5 py-2 text-[15px] font-medium transition-colors ${
                  active
                    ? showBar
                      ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100'
                      : 'bg-zinc-900/8 text-zinc-900 dark:bg-white/10 dark:text-white'
                    : showBar
                    ? 'text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100'
                    : 'text-zinc-700 hover:bg-zinc-900/5 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2 rounded-full border border-emerald-200/90 bg-emerald-50/90 px-3.5 py-1.5 text-xs font-medium text-emerald-800 backdrop-blur-xs sm:flex sm:text-[13px] dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>Local processing</span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200/90 bg-white/85 text-zinc-700 backdrop-blur-xs transition-colors hover:bg-white sm:h-11 sm:w-11 dark:border-zinc-800 dark:bg-zinc-900/85 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200/90 bg-white/85 text-zinc-700 backdrop-blur-xs transition-colors hover:bg-white md:hidden dark:border-zinc-800 dark:bg-zinc-900/85 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-stone-200/80 bg-white/95 px-4 py-3 backdrop-blur-md md:hidden dark:border-zinc-800 dark:bg-zinc-950/95"
        >
          <div className="grid grid-cols-2 gap-2">
            {QUICK_LINKS.map((item) => {
              const active = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleNav(e, item.path)}
                  className={`flex min-h-[44px] items-center justify-center rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'bg-stone-100 text-zinc-700 hover:bg-stone-200/70 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
