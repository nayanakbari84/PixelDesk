import { ArrowLeft } from 'lucide-react';
import BatchWorkspace from '../components/BatchWorkspace';
import InteractiveEditorWorkspace from '../components/InteractiveEditorWorkspace';
import ToolIcon from '../components/ToolIcon';

export default function ToolPage({ tool, onNavigate }) {
  if (!tool) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Tool not found</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          The tool you are looking for does not exist.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to all tools
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All Tools
          </a>

          <div className="mt-2 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <ToolIcon name={tool.icon} className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                {tool.name}
              </h1>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{tool.description}</p>
            </div>
          </div>
        </div>
      </div>

      {tool.batch ? (
        <BatchWorkspace key={tool.slug} tool={tool} />
      ) : (
        <InteractiveEditorWorkspace key={tool.slug} tool={tool} />
      )}
    </div>
  );
}
