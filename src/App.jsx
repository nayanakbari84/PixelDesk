import { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ToolPage from './pages/ToolPage';
import { getToolBySlug } from './tools/registry';

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname || '/');
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname || '/');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', next === 'dark');
      try {
        localStorage.setItem('pixeldesk-theme', next);
      } catch {}
      return next;
    });
  }, []);

  const navigate = useCallback((nextPath) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, '', nextPath);
      setPath(nextPath);
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  const toolMatch = path.match(/^\/tool\/([^/]+)\/?$/);
  const activeTool = toolMatch ? getToolBySlug(toolMatch[1]) : null;

  return (
    <div className="relative flex min-h-screen flex-col bg-slate-100/85 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Full-Page Animated Blurred Background (stronger at top, subtle at bottom) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        {/* Top / Hero Ambient Blobs */}
        <div className="animate-ambient absolute -top-24 left-[4%] h-80 w-80 rounded-full bg-blue-400/30 blur-3xl sm:h-[460px] sm:w-[460px] dark:bg-blue-500/22" />
        <div className="animate-ambient-reverse absolute -top-12 right-[4%] h-80 w-80 rounded-full bg-indigo-400/30 blur-3xl sm:h-[480px] sm:w-[480px] dark:bg-indigo-500/22" />
        <div className="animate-ambient absolute left-[38%] top-20 h-64 w-64 rounded-full bg-sky-300/25 blur-3xl sm:h-80 sm:w-80 dark:bg-cyan-500/15" />

        {/* Subtle Bottom Ambient Blobs */}
        <div className="animate-ambient-reverse absolute -bottom-28 left-[12%] h-64 w-64 rounded-full bg-indigo-300/15 blur-3xl sm:h-80 sm:w-80 dark:bg-indigo-500/10" />
        <div className="animate-ambient absolute -bottom-24 right-[15%] h-60 w-60 rounded-full bg-blue-300/15 blur-3xl sm:h-72 sm:w-72 dark:bg-blue-500/10" />

        {/* Uneven Optical Graph-Paper Grid */}
        <div className="bg-graph-soft absolute inset-0" />
        <div className="bg-graph-crisp absolute inset-0" />
      </div>

      <Navbar
        currentPath={path}
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-4 pb-10 pt-20 sm:px-6 sm:pb-12 sm:pt-24 lg:px-8 lg:pt-24">
        {toolMatch ? (
          <ToolPage tool={activeTool} onNavigate={navigate} />
        ) : (
          <HomePage onNavigate={navigate} />
        )}
      </main>

      <footer className="relative z-10 border-t border-stone-200/80 bg-white/80 py-5 text-center text-xs text-zinc-500 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80 dark:text-zinc-400">
        PixelDesk · Browser-based image tools. Your files stay on your device.
      </footer>
    </div>
  );
}
