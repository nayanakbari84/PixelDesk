import { useEffect, useRef, useState } from 'react';
import {
  Download,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
  Trash2,
  Undo2,
} from 'lucide-react';
import DropZone from './DropZone';
import { downloadBlob, formatBytes, loadImageFromFile } from '../utils/imageHelpers';
import {
  applyBlurRegions,
  applyFilters,
  applyRoundFrame,
  applyTextCaption,
  cropAndRotateImage,
  drawBlurRegionsToCanvas,
  drawFilteredToCanvas,
  drawRoundFrameToCanvas,
  drawTextCaptionToCanvas,
} from '../utils/imageProcessors';

const CROP_PRESETS = [
  { id: 'free', label: 'Free', ratio: null },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '9:16', label: '9:16', ratio: 9 / 16 },
];

export default function InteractiveEditorWorkspace({ tool }) {
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Crop & Rotate state
  const [rotateDeg, setRotateDeg] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [cropPreset, setCropPreset] = useState('free');
  const [cropBox, setCropBox] = useState({ x: 0.08, y: 0.08, w: 0.84, h: 0.84 });

  // Filters state
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const [sepia, setSepia] = useState(0);
  const [blur, setBlur] = useState(0);

  // Round corners & frame state
  const [radius, setRadius] = useState(32);
  const [circle, setCircle] = useState(false);
  const [padding, setPadding] = useState(24);
  const [bgColor, setBgColor] = useState('transparent');

  // Blur / Pixelate regions state
  const [regions, setRegions] = useState([]);
  const [redactMode, setRedactMode] = useState('pixelate');
  const [intensity, setIntensity] = useState(18);
  const [dragStart, setDragStart] = useState(null);
  const [dragCurrent, setDragCurrent] = useState(null);

  // Add text state
  const [captionText, setCaptionText] = useState('Sample Caption');
  const [captionPos, setCaptionPos] = useState('bottom');
  const [captionSize, setCaptionSize] = useState(46);
  const [captionColor, setCaptionColor] = useState('#ffffff');
  const [captionStroke, setCaptionStroke] = useState('#0f172a');
  const [captionBar, setCaptionBar] = useState(false);

  const canvasRef = useRef(null);
  const overlayRef = useRef(null);

  useEffect(() => {
    return () => {
      if (item) URL.revokeObjectURL(item.url);
    };
  }, [item]);

  const handleFileSelected = async (files) => {
    setError('');
    try {
      const loaded = await loadImageFromFile(files[0]);
      setItem(loaded);
      setRotateDeg(0);
      setFlipH(false);
      setFlipV(false);
      setCropBox({ x: 0.08, y: 0.08, w: 0.84, h: 0.84 });
      setRegions([]);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (!item || !canvasRef.current) return;
    const canvas = canvasRef.current;

    if (tool.slug === 'filters') {
      drawFilteredToCanvas(canvas, item, {
        brightness,
        contrast,
        saturate,
        grayscale,
        sepia,
        blur,
      });
    } else if (tool.slug === 'round-frame') {
      drawRoundFrameToCanvas(canvas, item, { radius, circle, padding, bgColor });
    } else if (tool.slug === 'blur-area') {
      const activeDrag =
        dragStart && dragCurrent
          ? [
              {
                x: Math.min(dragStart.x, dragCurrent.x),
                y: Math.min(dragStart.y, dragCurrent.y),
                w: Math.abs(dragCurrent.x - dragStart.x),
                h: Math.abs(dragCurrent.y - dragStart.y),
              },
            ]
          : [];
      drawBlurRegionsToCanvas(canvas, item, {
        regions: [...regions, ...activeDrag],
        mode: redactMode,
        intensity,
      });
    } else if (tool.slug === 'add-text') {
      drawTextCaptionToCanvas(canvas, item, {
        text: captionText,
        position: captionPos,
        fontSize: captionSize,
        textColor: captionColor,
        strokeColor: captionStroke,
        showBackground: captionBar,
      });
    }
  }, [
    item,
    tool.slug,
    brightness,
    contrast,
    saturate,
    grayscale,
    sepia,
    blur,
    radius,
    circle,
    padding,
    bgColor,
    regions,
    redactMode,
    intensity,
    dragStart,
    dragCurrent,
    captionText,
    captionPos,
    captionSize,
    captionColor,
    captionStroke,
    captionBar,
  ]);

  const getNormalizedCoords = (e, el) => {
    const rect = el.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    return { x, y };
  };

  const applyAspectPreset = (preset) => {
    setCropPreset(preset.id);
    if (!preset.ratio || !item) {
      setCropBox({ x: 0.08, y: 0.08, w: 0.84, h: 0.84 });
      return;
    }
    const isRightAngle = Math.abs(rotateDeg % 180) === 90;
    const effW = isRightAngle ? item.height : item.width;
    const effH = isRightAngle ? item.width : item.height;
    const imgRatio = effW / effH;

    let w = 0.8;
    let h = (w * imgRatio) / preset.ratio;
    if (h > 0.85) {
      h = 0.85;
      w = (h * preset.ratio) / imgRatio;
    }
    setCropBox({
      x: (1 - w) / 2,
      y: (1 - h) / 2,
      w,
      h,
    });
  };

  const handleDownload = async () => {
    if (!item) return;
    setSaving(true);
    setError('');
    try {
      let res;
      if (tool.slug === 'crop') {
        res = await cropAndRotateImage(item, { crop: cropBox, rotateDeg, flipH, flipV });
      } else if (tool.slug === 'filters') {
        res = await applyFilters(item, {
          brightness,
          contrast,
          saturate,
          grayscale,
          sepia,
          blur,
        });
      } else if (tool.slug === 'round-frame') {
        res = await applyRoundFrame(item, { radius, circle, padding, bgColor });
      } else if (tool.slug === 'blur-area') {
        res = await applyBlurRegions(item, { regions, mode: redactMode, intensity });
      } else if (tool.slug === 'add-text') {
        res = await applyTextCaption(item, {
          text: captionText,
          position: captionPos,
          fontSize: captionSize,
          textColor: captionColor,
          strokeColor: captionStroke,
          showBackground: captionBar,
        });
      }
      if (res) downloadBlob(res.blob, res.filename);
    } catch (err) {
      setError(err.message || 'Could not export image.');
    } finally {
      setSaving(false);
    }
  };

  if (!item) {
    return (
      <div className="space-y-4">
        <DropZone multiple={false} onFilesSelected={handleFileSelected} />
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </p>
        )}
      </div>
    );
  }

  const toggleBtnClass = (active) =>
    `rounded-lg border py-1.5 text-xs font-medium transition-colors ${
      active
        ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
        : 'border-stone-200 bg-white text-zinc-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
    }`;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="font-medium text-zinc-900 dark:text-zinc-100">{item.name}</span>
          <span className="text-zinc-500 dark:text-zinc-400">
            {item.width} × {item.height} px · {formatBytes(item.size)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setItem(null)}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-stone-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Choose another
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive Preview Area */}
        <div className="lg:col-span-8">
          <div className="checkerboard-bg flex min-h-[260px] max-h-[460px] items-center justify-center overflow-hidden rounded-2xl border border-stone-200 p-4 sm:min-h-[380px] sm:max-h-[560px] sm:p-6 dark:border-zinc-800">
            {tool.slug === 'crop' ? (
              <div
                ref={overlayRef}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const pt = getNormalizedCoords(e, overlayRef.current);
                  setDragStart(pt);
                  setDragCurrent(pt);
                }}
                onPointerMove={(e) => {
                  if (!dragStart) return;
                  setDragCurrent(getNormalizedCoords(e, overlayRef.current));
                }}
                onPointerUp={() => {
                  if (dragStart && dragCurrent) {
                    const x = Math.min(dragStart.x, dragCurrent.x);
                    const y = Math.min(dragStart.y, dragCurrent.y);
                    const w = Math.abs(dragCurrent.x - dragStart.x);
                    const h = Math.abs(dragCurrent.y - dragStart.y);
                    if (w > 0.03 && h > 0.03) {
                      setCropBox({ x, y, w, h });
                      setCropPreset('free');
                    }
                  }
                  setDragStart(null);
                  setDragCurrent(null);
                }}
                onPointerCancel={() => {
                  setDragStart(null);
                  setDragCurrent(null);
                }}
                className="relative inline-block touch-none cursor-crosshair select-none"
              >
                <img
                  src={item.url}
                  alt={item.name}
                  draggable={false}
                  style={{
                    transform: `rotate(${rotateDeg}deg) scaleX(${flipH ? -1 : 1}) scaleY(${
                      flipV ? -1 : 1
                    })`,
                  }}
                  className="max-h-[460px] max-w-full rounded shadow-sm transition-transform duration-150"
                />
                {(() => {
                  const activeBox =
                    dragStart && dragCurrent
                      ? {
                          x: Math.min(dragStart.x, dragCurrent.x),
                          y: Math.min(dragStart.y, dragCurrent.y),
                          w: Math.abs(dragCurrent.x - dragStart.x),
                          h: Math.abs(dragCurrent.y - dragStart.y),
                        }
                      : cropBox;
                  return (
                    <div
                      style={{
                        left: `${activeBox.x * 100}%`,
                        top: `${activeBox.y * 100}%`,
                        width: `${activeBox.w * 100}%`,
                        height: `${activeBox.h * 100}%`,
                        boxShadow: '0 0 0 9999px rgba(9, 9, 11, 0.5)',
                      }}
                      className="pointer-events-none absolute border-2 border-white"
                    />
                  );
                })()}
              </div>
            ) : (
              <canvas
                ref={canvasRef}
                onPointerDown={(e) => {
                  if (tool.slug !== 'blur-area') return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const pt = getNormalizedCoords(e, canvasRef.current);
                  setDragStart(pt);
                  setDragCurrent(pt);
                }}
                onPointerMove={(e) => {
                  if (tool.slug !== 'blur-area' || !dragStart) return;
                  setDragCurrent(getNormalizedCoords(e, canvasRef.current));
                }}
                onPointerUp={() => {
                  if (tool.slug !== 'blur-area') return;
                  if (dragStart && dragCurrent) {
                    const x = Math.min(dragStart.x, dragCurrent.x);
                    const y = Math.min(dragStart.y, dragCurrent.y);
                    const w = Math.abs(dragCurrent.x - dragStart.x);
                    const h = Math.abs(dragCurrent.y - dragStart.y);
                    if (w > 0.015 && h > 0.015) {
                      setRegions((prev) => [...prev, { x, y, w, h }]);
                    }
                  }
                  setDragStart(null);
                  setDragCurrent(null);
                }}
                onPointerCancel={() => {
                  setDragStart(null);
                  setDragCurrent(null);
                }}
                className={`max-h-[420px] sm:max-h-[480px] max-w-full rounded-lg shadow-sm ${
                  tool.slug === 'blur-area' ? 'touch-none cursor-crosshair' : ''
                }`}
              />
            )}
          </div>
          {(tool.slug === 'crop' || tool.slug === 'blur-area') && (
            <p className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
              {tool.slug === 'crop'
                ? 'Drag on the image to draw a custom crop area, or pick an aspect preset.'
                : 'Drag on the image to blur or pixelate any region.'}
            </p>
          )}
        </div>

        {/* Controls Sidebar */}
        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Controls</h3>

            <div className="mt-4 space-y-5">
              {/* Crop & Rotate Controls */}
              {tool.slug === 'crop' && (
                <>
                  <div>
                    <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Aspect Ratio
                    </span>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {CROP_PRESETS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => applyAspectPreset(p)}
                          className={toggleBtnClass(cropPreset === p.id)}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Rotate & Flip
                    </span>
                    <div className="mt-1.5 grid grid-cols-4 gap-2">
                      <button
                        type="button"
                        onClick={() => setRotateDeg((d) => (d - 90 + 360) % 360)}
                        title="Rotate Left 90°"
                        className="flex items-center justify-center rounded-lg border border-stone-200 bg-white py-2 text-zinc-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setRotateDeg((d) => (d + 90) % 360)}
                        title="Rotate Right 90°"
                        className="flex items-center justify-center rounded-lg border border-stone-200 bg-white py-2 text-zinc-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                      >
                        <RotateCw className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFlipH((v) => !v)}
                        title="Flip Horizontal"
                        className={`flex items-center justify-center rounded-lg border py-2 ${
                          flipH
                            ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                            : 'border-stone-200 bg-white text-zinc-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                        }`}
                      >
                        <FlipHorizontal2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFlipV((v) => !v)}
                        title="Flip Vertical"
                        className={`flex items-center justify-center rounded-lg border py-2 ${
                          flipV
                            ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                            : 'border-stone-200 bg-white text-zinc-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                        }`}
                      >
                        <FlipVertical2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Filters Controls */}
              {tool.slug === 'filters' && (
                <div className="space-y-3.5">
                  {[
                    { label: 'Brightness', val: brightness, set: setBrightness, min: 30, max: 200, unit: '%' },
                    { label: 'Contrast', val: contrast, set: setContrast, min: 30, max: 200, unit: '%' },
                    { label: 'Saturation', val: saturate, set: setSaturate, min: 0, max: 200, unit: '%' },
                    { label: 'Grayscale', val: grayscale, set: setGrayscale, min: 0, max: 100, unit: '%' },
                    { label: 'Sepia', val: sepia, set: setSepia, min: 0, max: 100, unit: '%' },
                    { label: 'Blur', val: blur, set: setBlur, min: 0, max: 20, unit: 'px' },
                  ].map((s) => (
                    <div key={s.label}>
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">
                          {s.label}
                        </span>
                        <span className="text-zinc-500 dark:text-zinc-400">
                          {s.val}
                          {s.unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={s.min}
                        max={s.max}
                        value={s.val}
                        onChange={(e) => s.set(Number(e.target.value))}
                        className="mt-1 w-full accent-blue-600"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setBrightness(100);
                      setContrast(100);
                      setSaturate(100);
                      setGrayscale(0);
                      setSepia(0);
                      setBlur(0);
                    }}
                    className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Reset all adjustments
                  </button>
                </div>
              )}

              {/* Round Corners & Frame Controls */}
              {tool.slug === 'round-frame' && (
                <div className="space-y-4">
                  <label className="flex items-center gap-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    <input
                      type="checkbox"
                      checked={circle}
                      onChange={(e) => setCircle(e.target.checked)}
                      className="h-4 w-4 rounded border-stone-300 text-blue-600 dark:border-zinc-700"
                    />
                    Circle crop (1:1 avatar)
                  </label>

                  {!circle && (
                    <div>
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">
                          Corner Radius
                        </span>
                        <span className="text-zinc-500 dark:text-zinc-400">{radius}px</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="200"
                        value={radius}
                        onChange={(e) => setRadius(Number(e.target.value))}
                        className="mt-1 w-full accent-blue-600"
                      />
                    </div>
                  )}

                  <div>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        Frame Padding
                      </span>
                      <span className="text-zinc-500 dark:text-zinc-400">{padding}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="120"
                      value={padding}
                      onChange={(e) => setPadding(Number(e.target.value))}
                      className="mt-1 w-full accent-blue-600"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Background
                    </span>
                    <div className="mt-1.5 grid grid-cols-4 gap-2">
                      {[
                        { id: 'transparent', label: 'None' },
                        { id: '#ffffff', label: 'White' },
                        { id: '#f1f5f9', label: 'Slate' },
                        { id: '#0f172a', label: 'Dark' },
                      ].map((bg) => (
                        <button
                          key={bg.id}
                          type="button"
                          onClick={() => setBgColor(bg.id)}
                          className={toggleBtnClass(bgColor === bg.id)}
                        >
                          {bg.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Blur / Pixelate Area Controls */}
              {tool.slug === 'blur-area' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRedactMode('pixelate')}
                      className={toggleBtnClass(redactMode === 'pixelate')}
                    >
                      Pixelate
                    </button>
                    <button
                      type="button"
                      onClick={() => setRedactMode('blur')}
                      className={toggleBtnClass(redactMode === 'blur')}
                    >
                      Smooth Blur
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        Intensity
                      </span>
                      <span className="text-zinc-500 dark:text-zinc-400">{intensity}</span>
                    </div>
                    <input
                      type="range"
                      min="6"
                      max="40"
                      value={intensity}
                      onChange={(e) => setIntensity(Number(e.target.value))}
                      className="mt-1 w-full accent-blue-600"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={regions.length === 0}
                      onClick={() => setRegions((prev) => prev.slice(0, -1))}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white py-2 text-xs font-medium text-zinc-700 hover:bg-stone-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                    >
                      <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Undo ({regions.length})
                    </button>
                    <button
                      type="button"
                      disabled={regions.length === 0}
                      onClick={() => setRegions([])}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white py-2 text-xs font-medium text-zinc-700 hover:bg-stone-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Clear All
                    </button>
                  </div>
                </div>
              )}

              {/* Add Text & Caption Controls */}
              {tool.slug === 'add-text' && (
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="caption-text"
                      className="block text-xs font-medium text-zinc-600 dark:text-zinc-400"
                    >
                      Caption Text
                    </label>
                    <textarea
                      id="caption-text"
                      rows={2}
                      value={captionText}
                      onChange={(e) => setCaptionText(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-base text-zinc-900 focus:border-blue-500 focus:outline-none sm:text-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                      Position
                    </span>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {['top', 'center', 'bottom'].map((pos) => (
                        <button
                          key={pos}
                          type="button"
                          onClick={() => setCaptionPos(pos)}
                          className={`${toggleBtnClass(captionPos === pos)} capitalize`}
                        >
                          {pos}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        Text Size
                      </span>
                      <span className="text-zinc-500 dark:text-zinc-400">{captionSize}px</span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="96"
                      value={captionSize}
                      onChange={(e) => setCaptionSize(Number(e.target.value))}
                      className="mt-1 w-full accent-blue-600"
                    />
                  </div>

                  <div className="flex items-center gap-4">
                    <div>
                      <label
                        htmlFor="cap-color"
                        className="block text-xs text-zinc-600 dark:text-zinc-400"
                      >
                        Text
                      </label>
                      <input
                        id="cap-color"
                        type="color"
                        value={captionColor}
                        onChange={(e) => setCaptionColor(e.target.value)}
                        className="mt-1 h-8 w-12 rounded border border-stone-300 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-800"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="cap-stroke"
                        className="block text-xs text-zinc-600 dark:text-zinc-400"
                      >
                        Outline
                      </label>
                      <input
                        id="cap-stroke"
                        type="color"
                        value={captionStroke}
                        onChange={(e) => setCaptionStroke(e.target.value)}
                        className="mt-1 h-8 w-12 rounded border border-stone-300 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-800"
                      />
                    </div>
                    <label className="mt-4 flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      <input
                        type="checkbox"
                        checked={captionBar}
                        onChange={(e) => setCaptionBar(e.target.checked)}
                        className="h-4 w-4 rounded border-stone-300 text-blue-600 dark:border-zinc-700"
                      />
                      Backdrop bar
                    </label>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 border-t border-stone-100 pt-5 dark:border-zinc-800">
              <button
                type="button"
                onClick={handleDownload}
                disabled={saving}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {saving ? 'Exporting...' : 'Download Image'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
