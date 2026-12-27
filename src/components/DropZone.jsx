import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Sparkles, Upload } from 'lucide-react';
import { createSampleImageFile } from '../utils/imageHelpers';

export default function DropZone({ multiple = false, onFilesSelected, label }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);

  useEffect(() => {
    const handlePaste = (e) => {
      const items = Array.from(e.clipboardData?.items || []);
      const files = items
        .filter((item) => item.type.startsWith('image/'))
        .map((item) => item.getAsFile())
        .filter(Boolean);
      if (files.length > 0) {
        onFilesSelected(multiple ? files : [files[0]]);
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [multiple, onFilesSelected]);

  const handleFiles = (fileList) => {
    const valid = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (valid.length > 0) {
      onFilesSelected(multiple ? valid : [valid[0]]);
    }
  };

  const handleSample = async (e) => {
    e.stopPropagation();
    setLoadingSample(true);
    try {
      const file = await createSampleImageFile();
      onFilesSelected([file]);
    } finally {
      setLoadingSample(false);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-10 text-center transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 sm:px-6 sm:py-14 ${
        isDragging
          ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30'
          : 'border-stone-300 bg-white hover:border-blue-400 hover:bg-stone-50/70 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-blue-500 dark:hover:bg-zinc-800/70'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 sm:h-14 sm:w-14 dark:bg-blue-950/60 dark:text-blue-400">
        <Upload className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
      </div>

      <h2 className="text-base font-semibold text-zinc-900 sm:text-lg dark:text-zinc-100">
        {label || (multiple ? 'Tap to choose images or drop them here' : 'Tap to choose an image or drop it here')}
      </h2>
      <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
        Supports PNG, JPEG, and WebP.
        <span className="hidden sm:inline">
          {' '}You can also paste with <kbd className="rounded border border-stone-200 bg-stone-100 px-1.5 py-0.5 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">Ctrl+V</kbd>.
        </span>
      </p>

      <div className="mt-6 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
        <span className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-blue-700 sm:w-auto">
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
          {multiple ? 'Select Images' : 'Select Image'}
        </span>

        <button
          type="button"
          onClick={handleSample}
          disabled={loadingSample}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-stone-50 disabled:opacity-60 sm:w-auto dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
        >
          <Sparkles className="h-4 w-4 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
          {loadingSample ? 'Loading...' : 'Try sample image'}
        </button>
      </div>
    </div>
  );
}
