import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import DropZone from './DropZone';
import {
  downloadAsZip,
  downloadBlob,
  formatBytes,
  loadImageFromFile,
} from '../utils/imageHelpers';
import {
  applyWatermark,
  compressImage,
  convertImage,
  drawWatermarkToCanvas,
  resizeImage,
  stripMetadata,
} from '../utils/imageProcessors';

export default function BatchWorkspace({ tool }) {
  const [items, setItems] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [results, setResults] = useState({});
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  // Compress & Convert options
  const [quality, setQuality] = useState(80);
  const [format, setFormat] = useState(tool.slug === 'convert' ? 'image/webp' : 'auto');

  // Resize options
  const [width, setWidth] = useState(1200);
  const [height, setHeight] = useState(800);
  const [lockAspect, setLockAspect] = useState(true);
  const [scalePct, setScalePct] = useState(100);

  // Watermark options
  const [wmMode, setWmMode] = useState('text');
  const [wmText, setWmText] = useState('© PixelDesk');
  const [wmColor, setWmColor] = useState('#ffffff');
  const [wmFontSize, setWmFontSize] = useState(38);
  const [wmOpacity, setWmOpacity] = useState(60);
  const [wmPosition, setWmPosition] = useState('bottom-right');
  const [wmRotation, setWmRotation] = useState(-25);
  const [wmLogoImg, setWmLogoImg] = useState(null);
  const [wmLogoScale, setWmLogoScale] = useState(20);

  const previewCanvasRef = useRef(null);
  const addMoreRef = useRef(null);
  const logoInputRef = useRef(null);

  const activeItem = items[selectedIndex] || null;
  const activeResult = activeItem ? results[activeItem.id] : null;

  useEffect(() => {
    return () => {
      items.forEach((it) => URL.revokeObjectURL(it.url));
    };
  }, []);

  useEffect(() => {
    if (tool.slug === 'resize' && activeItem) {
      setWidth(activeItem.width);
      setHeight(activeItem.height);
      setScalePct(100);
    }
  }, [tool.slug, activeItem?.id]);

  useEffect(() => {
    if (tool.slug !== 'watermark' || !activeItem || !previewCanvasRef.current) return;
    drawWatermarkToCanvas(previewCanvasRef.current, activeItem, {
      mode: wmMode,
      text: wmText,
      textColor: wmColor,
      fontSize: wmFontSize,
      logoImg: wmLogoImg,
      logoScale: wmLogoScale / 100,
      opacity: wmOpacity / 100,
      position: wmPosition,
      rotation: wmRotation,
    });
  }, [
    tool.slug,
    activeItem,
    wmMode,
    wmText,
    wmColor,
    wmFontSize,
    wmLogoImg,
    wmLogoScale,
    wmOpacity,
    wmPosition,
    wmRotation,
  ]);

  const handleFilesSelected = async (files) => {
    setError('');
    try {
      const loaded = await Promise.all(
        files.map(async (f) => {
          const data = await loadImageFromFile(f);
          return { ...data, id: `${f.name}-${f.size}-${Math.random().toString(36).slice(2, 7)}` };
        })
      );
      setItems((prev) => {
        const next = [...prev, ...loaded];
        if (prev.length === 0) setSelectedIndex(0);
        return next;
      });
      setResults({});
    } catch (err) {
      setError(err.message);
    }
  };

  const handleClear = () => {
    items.forEach((it) => URL.revokeObjectURL(it.url));
    setItems([]);
    setResults({});
    setSelectedIndex(0);
    setError('');
  };

  const handleRemoveItem = (id) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.url);
      const next = prev.filter((i) => i.id !== id);
      if (selectedIndex >= next.length) setSelectedIndex(Math.max(0, next.length - 1));
      return next;
    });
    setResults((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleWidthChange = (val) => {
    const w = Math.max(1, Number(val) || 1);
    setWidth(w);
    if (lockAspect && activeItem) {
      setHeight(Math.max(1, Math.round((w / activeItem.width) * activeItem.height)));
    }
  };

  const handleHeightChange = (val) => {
    const h = Math.max(1, Number(val) || 1);
    setHeight(h);
    if (lockAspect && activeItem) {
      setWidth(Math.max(1, Math.round((h / activeItem.height) * activeItem.width)));
    }
  };

  const handleScalePct = (pct) => {
    setScalePct(pct);
    if (activeItem) {
      setWidth(Math.max(1, Math.round((activeItem.width * pct) / 100)));
      setHeight(Math.max(1, Math.round((activeItem.height * pct) / 100)));
    }
  };

  const processSingle = async (item) => {
    switch (tool.slug) {
      case 'compress':
        return compressImage(item, { quality: quality / 100, format });
      case 'resize':
        return resizeImage(item, { width, height, format });
      case 'convert':
        return convertImage(item, { format, quality: quality / 100 });
      case 'watermark':
        return applyWatermark(item, {
          mode: wmMode,
          text: wmText,
          textColor: wmColor,
          fontSize: wmFontSize,
          logoImg: wmLogoImg,
          logoScale: wmLogoScale / 100,
          opacity: wmOpacity / 100,
          position: wmPosition,
          rotation: wmRotation,
          format: 'auto',
        });
      case 'metadata':
        return stripMetadata(item, { format: 'auto' });
      default:
        throw new Error('Unknown tool');
    }
  };

  const handleProcessAll = async () => {
    if (items.length === 0) return;
    setProcessing(true);
    setError('');
    try {
      const nextResults = {};
      for (const item of items) {
        const res = await processSingle(item);
        nextResults[item.id] = {
          ...res,
          previewUrl: URL.createObjectURL(res.blob),
        };
      }
      setResults(nextResults);
    } catch (err) {
      setError(err.message || 'Processing failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadAll = async () => {
    const entries = items.map((it) => results[it.id]).filter(Boolean);
    if (entries.length === 0) return;
    if (entries.length === 1) {
      downloadBlob(entries[0].blob, entries[0].filename);
    } else {
      await downloadAsZip(entries, `pixeldesk-${tool.slug}.zip`);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const loaded = await loadImageFromFile(file);
      setWmLogoImg(loaded.img);
    } catch (err) {
      setError(err.message);
    }
  };

  if (items.length === 0) {
    return (
      <div className="space-y-4">
        <DropZone multiple onFilesSelected={handleFilesSelected} />
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </p>
        )}
      </div>
    );
  }

  const allProcessed = items.every((it) => Boolean(results[it.id]));

  const toggleBtnClass = (active) =>
    `rounded-lg border py-2 text-xs font-medium transition-colors ${
      active
        ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
        : 'border-stone-200 bg-white text-zinc-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
    }`;

  return (
    <div className="space-y-5">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {items.length} {items.length === 1 ? 'image' : 'images'} loaded
          </span>
          <input
            ref={addMoreRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              const files = Array.from(e.target.files || []).filter((f) =>
                f.type.startsWith('image/')
              );
              if (files.length > 0) handleFilesSelected(files);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => addMoreRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add more
          </button>
        </div>

        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-stone-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Start over
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left/Center Preview Area */}
        <div className="space-y-4 lg:col-span-8">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <div className="checkerboard-bg flex min-h-[240px] max-h-[440px] items-center justify-center p-4 sm:min-h-[340px] sm:max-h-[520px] sm:p-6">
              {tool.slug === 'watermark' && !activeResult ? (
                <canvas
                  ref={previewCanvasRef}
                  className="max-h-[460px] max-w-full rounded-lg object-contain shadow-sm"
                />
              ) : (
                <img
                  src={activeResult ? activeResult.previewUrl : activeItem.url}
                  alt={activeItem.name}
                  className="max-h-[460px] max-w-full rounded-lg object-contain shadow-sm"
                />
              )}
            </div>

            {/* File Metadata Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 bg-stone-50 px-4 py-3 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                  {activeItem.name}
                </span>
                <span>
                  {activeItem.width} × {activeItem.height} px
                </span>
                <span>Original: {formatBytes(activeItem.size)}</span>
              </div>

              {activeResult && (
                <div className="flex items-center gap-2 font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>
                    Result: {formatBytes(activeResult.blob.size)} (
                    {activeResult.width} × {activeResult.height})
                  </span>
                  {activeResult.blob.size < activeItem.size && (
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[11px] dark:bg-emerald-950/80 dark:text-emerald-300">
                      -{Math.round((1 - activeResult.blob.size / activeItem.size) * 100)}%
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Batch Thumbnail Strip */}
          {items.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {items.map((it, idx) => {
                const isSelected = idx === selectedIndex;
                const done = Boolean(results[it.id]);
                return (
                  <div
                    key={it.id}
                    className={`group relative flex-shrink-0 rounded-xl border p-1.5 transition-colors ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-950/40'
                        : 'border-stone-200 bg-white hover:border-stone-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(idx)}
                      className="block h-16 w-20 overflow-hidden rounded-lg"
                    >
                      <img src={it.url} alt={it.name} className="h-full w-full object-cover" />
                    </button>
                    {done && (
                      <span className="absolute bottom-2 left-2 rounded bg-emerald-600 px-1 text-[10px] font-medium text-white">
                        Ready
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(it.id)}
                      aria-label={`Remove ${it.name}`}
                      className="absolute -right-1.5 -top-1.5 hidden rounded-full border border-stone-200 bg-white p-1 text-zinc-500 shadow-xs hover:text-red-600 group-hover:block dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Control Panel */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Settings</h3>

            <div className="mt-4 space-y-5">
              {/* Compress Controls */}
              {tool.slug === 'compress' && (
                <>
                  <div>
                    <div className="flex justify-between text-sm">
                      <label
                        htmlFor="compress-quality"
                        className="font-medium text-zinc-700 dark:text-zinc-300"
                      >
                        Quality
                      </label>
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        {quality}%
                      </span>
                    </div>
                    <input
                      id="compress-quality"
                      type="range"
                      min="10"
                      max="95"
                      value={quality}
                      onChange={(e) => {
                        setQuality(Number(e.target.value));
                        setResults({});
                      }}
                      className="mt-2 w-full accent-blue-600"
                    />
                    <div className="mt-1 flex justify-between text-xs text-zinc-400 dark:text-zinc-500">
                      <span>Smallest file</span>
                      <span>Best quality</span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="compress-format"
                      className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                    >
                      Output Format
                    </label>
                    <select
                      id="compress-format"
                      value={format}
                      onChange={(e) => {
                        setFormat(e.target.value);
                        setResults({});
                      }}
                      className="mt-1.5 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-base text-zinc-900 focus:border-blue-500 focus:outline-none sm:min-h-0 sm:text-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                    >
                      <option value="auto">Keep original format</option>
                      <option value="image/webp">WebP (smallest)</option>
                      <option value="image/jpeg">JPEG</option>
                      <option value="image/png">PNG</option>
                    </select>
                  </div>
                </>
              )}

              {/* Resize Controls */}
              {tool.slug === 'resize' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="resize-w"
                        className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                      >
                        Width (px)
                      </label>
                      <input
                        id="resize-w"
                        type="number"
                        min="1"
                        value={width}
                        onChange={(e) => {
                          handleWidthChange(e.target.value);
                          setResults({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-base text-zinc-900 focus:border-blue-500 focus:outline-none sm:min-h-0 sm:text-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="resize-h"
                        className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                      >
                        Height (px)
                      </label>
                      <input
                        id="resize-h"
                        type="number"
                        min="1"
                        value={height}
                        onChange={(e) => {
                          handleHeightChange(e.target.value);
                          setResults({});
                        }}
                        className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-base text-zinc-900 focus:border-blue-500 focus:outline-none sm:min-h-0 sm:text-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setLockAspect((v) => !v)}
                    className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 hover:text-blue-600 dark:text-zinc-300 dark:hover:text-blue-400"
                  >
                    {lockAspect ? (
                      <Lock className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    ) : (
                      <Unlock className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                    )}
                    {lockAspect ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
                  </button>

                  <div>
                    <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Quick Scale
                    </span>
                    <div className="mt-1.5 grid grid-cols-4 gap-2">
                      {[25, 50, 75, 100].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => {
                            handleScalePct(pct);
                            setResults({});
                          }}
                          className={toggleBtnClass(scalePct === pct)}
                        >
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Convert Controls */}
              {tool.slug === 'convert' && (
                <>
                  <div>
                    <span className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      Convert to
                    </span>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {[
                        { id: 'image/png', label: 'PNG' },
                        { id: 'image/jpeg', label: 'JPEG' },
                        { id: 'image/webp', label: 'WebP' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setFormat(opt.id);
                            setResults({});
                          }}
                          className={toggleBtnClass(format === opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {format !== 'image/png' && (
                    <div>
                      <div className="flex justify-between text-sm">
                        <label
                          htmlFor="convert-quality"
                          className="font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          Quality
                        </label>
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                          {quality}%
                        </span>
                      </div>
                      <input
                        id="convert-quality"
                        type="range"
                        min="20"
                        max="100"
                        value={quality}
                        onChange={(e) => {
                          setQuality(Number(e.target.value));
                          setResults({});
                        }}
                        className="mt-2 w-full accent-blue-600"
                      />
                    </div>
                  )}
                </>
              )}

              {/* Watermark Controls */}
              {tool.slug === 'watermark' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setWmMode('text');
                        setResults({});
                      }}
                      className={toggleBtnClass(wmMode === 'text')}
                    >
                      Text Watermark
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setWmMode('logo');
                        setResults({});
                      }}
                      className={toggleBtnClass(wmMode === 'logo')}
                    >
                      Logo Image
                    </button>
                  </div>

                  {wmMode === 'text' ? (
                    <div className="space-y-3">
                      <div>
                        <label
                          htmlFor="wm-text"
                          className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                        >
                          Watermark Text
                        </label>
                        <input
                          id="wm-text"
                          type="text"
                          value={wmText}
                          onChange={(e) => {
                            setWmText(e.target.value);
                            setResults({});
                          }}
                          className="mt-1 min-h-[44px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-base text-zinc-900 focus:border-blue-500 focus:outline-none sm:min-h-0 sm:text-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
                            <span>Size</span>
                            <span>{wmFontSize}px</span>
                          </div>
                          <input
                            type="range"
                            min="16"
                            max="96"
                            value={wmFontSize}
                            onChange={(e) => {
                              setWmFontSize(Number(e.target.value));
                              setResults({});
                            }}
                            className="mt-1 w-full accent-blue-600"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="wm-color"
                            className="block text-xs text-zinc-600 dark:text-zinc-400"
                          >
                            Color
                          </label>
                          <input
                            id="wm-color"
                            type="color"
                            value={wmColor}
                            onChange={(e) => {
                              setWmColor(e.target.value);
                              setResults({});
                            }}
                            className="mt-1 h-8 w-10 rounded border border-stone-300 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-800"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleLogoUpload}
                      />
                      <button
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-stone-300 py-2.5 text-xs font-medium text-zinc-700 hover:border-blue-400 hover:bg-stone-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-blue-500 dark:hover:bg-zinc-800"
                      >
                        <Upload className="h-4 w-4" aria-hidden="true" />
                        {wmLogoImg ? 'Change logo image' : 'Upload logo (PNG recommended)'}
                      </button>
                      <div>
                        <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
                          <span>Logo Width</span>
                          <span>{wmLogoScale}%</span>
                        </div>
                        <input
                          type="range"
                          min="8"
                          max="60"
                          value={wmLogoScale}
                          onChange={(e) => {
                            setWmLogoScale(Number(e.target.value));
                            setResults({});
                          }}
                          className="mt-1 w-full accent-blue-600"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
                      <span>Opacity</span>
                      <span>{wmOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={wmOpacity}
                      onChange={(e) => {
                        setWmOpacity(Number(e.target.value));
                        setResults({});
                      }}
                      className="mt-1 w-full accent-blue-600"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Position
                    </span>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      {[
                        { id: 'top-left', label: 'Top Left' },
                        { id: 'center', label: 'Center' },
                        { id: 'top-right', label: 'Top Right' },
                        { id: 'bottom-left', label: 'Bottom L' },
                        { id: 'tiled', label: 'Tiled' },
                        { id: 'bottom-right', label: 'Bottom R' },
                      ].map((pos) => (
                        <button
                          key={pos.id}
                          type="button"
                          onClick={() => {
                            setWmPosition(pos.id);
                            setResults({});
                          }}
                          className={toggleBtnClass(wmPosition === pos.id)}
                        >
                          {pos.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Metadata & Strip EXIF */}
              {tool.slug === 'metadata' && (
                <div className="space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300">
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">File name</span>
                    <span className="max-w-[160px] truncate font-medium">{activeItem.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">Dimensions</span>
                    <span className="font-medium">
                      {activeItem.width} × {activeItem.height} px
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">MIME type</span>
                    <span className="font-medium">{activeItem.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500 dark:text-zinc-400">File size</span>
                    <span className="font-medium">{formatBytes(activeItem.size)}</span>
                  </div>
                  <p className="pt-2 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
                    Exporting re-encodes the pixels onto a fresh canvas, removing EXIF camera info,
                    GPS coordinates, and hidden tags.
                  </p>
                </div>
              )}
            </div>

            {/* Primary Action Buttons */}
            <div className="mt-6 space-y-2.5 border-t border-stone-100 pt-5 dark:border-zinc-800">
              <button
                type="button"
                onClick={handleProcessAll}
                disabled={processing}
                className="min-h-[46px] w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                {processing
                  ? 'Processing...'
                  : items.length > 1
                  ? `Process ${items.length} Images`
                  : tool.slug === 'metadata'
                  ? 'Strip Metadata & Prepare'
                  : 'Apply Changes'}
              </button>

              {allProcessed && (
                <button
                  type="button"
                  onClick={handleDownloadAll}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {items.length > 1 ? `Download All (${items.length} .zip)` : 'Download Image'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
