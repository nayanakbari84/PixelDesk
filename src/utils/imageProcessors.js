import { buildOutputFilename, canvasToBlob } from '../utils/imageHelpers';

function pickMime(requestedFormat, originalType) {
  if (requestedFormat && requestedFormat !== 'auto') {
    return requestedFormat;
  }
  if (originalType === 'image/jpeg' || originalType === 'image/webp' || originalType === 'image/png') {
    return originalType;
  }
  return 'image/png';
}

export async function compressImage(item, { quality = 0.75, format = 'auto' }) {
  const mime = pickMime(format, item.type);
  const canvas = document.createElement('canvas');
  canvas.width = item.width;
  canvas.height = item.height;
  const ctx = canvas.getContext('2d');

  if (mime === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(item.img, 0, 0);

  const blob = await canvasToBlob(canvas, mime, quality);
  return {
    blob,
    width: canvas.width,
    height: canvas.height,
    filename: buildOutputFilename(item.name, 'compressed', mime),
    mime,
  };
}

export async function resizeImage(item, { width, height, format = 'auto', quality = 0.92 }) {
  const mime = pickMime(format, item.type);
  const targetW = Math.max(1, Math.round(width));
  const targetH = Math.max(1, Math.round(height));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (mime === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.drawImage(item.img, 0, 0, targetW, targetH);

  const blob = await canvasToBlob(canvas, mime, quality);
  return {
    blob,
    width: targetW,
    height: targetH,
    filename: buildOutputFilename(item.name, `${targetW}x${targetH}`, mime),
    mime,
  };
}

export async function convertImage(item, { format = 'image/webp', quality = 0.9 }) {
  const canvas = document.createElement('canvas');
  canvas.width = item.width;
  canvas.height = item.height;
  const ctx = canvas.getContext('2d');

  if (format === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(item.img, 0, 0);

  const blob = await canvasToBlob(canvas, format, quality);
  return {
    blob,
    width: canvas.width,
    height: canvas.height,
    filename: buildOutputFilename(item.name, '', format),
    mime: format,
  };
}

export async function cropAndRotateImage(
  item,
  { crop, rotateDeg = 0, flipH = false, flipV = false, format = 'auto' }
) {
  const mime = pickMime(format, item.type);

  // First apply rotation/flip onto an intermediate canvas
  const rad = (rotateDeg * Math.PI) / 180;
  const isRightAngle = Math.abs(rotateDeg % 180) === 90;
  const rotW = isRightAngle ? item.height : item.width;
  const rotH = isRightAngle ? item.width : item.height;

  const rotCanvas = document.createElement('canvas');
  rotCanvas.width = rotW;
  rotCanvas.height = rotH;
  const rCtx = rotCanvas.getContext('2d');
  rCtx.translate(rotW / 2, rotH / 2);
  rCtx.rotate(rad);
  rCtx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
  rCtx.drawImage(item.img, -item.width / 2, -item.height / 2);

  // Crop from the rotated canvas (crop values are 0..1 normalized)
  const sx = Math.round((crop?.x ?? 0) * rotW);
  const sy = Math.round((crop?.y ?? 0) * rotH);
  const sw = Math.max(1, Math.round((crop?.w ?? 1) * rotW));
  const sh = Math.max(1, Math.round((crop?.h ?? 1) * rotH));

  const outCanvas = document.createElement('canvas');
  outCanvas.width = sw;
  outCanvas.height = sh;
  const oCtx = outCanvas.getContext('2d');
  if (mime === 'image/jpeg') {
    oCtx.fillStyle = '#ffffff';
    oCtx.fillRect(0, 0, sw, sh);
  }
  oCtx.drawImage(rotCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

  const blob = await canvasToBlob(outCanvas, mime, 0.92);
  return {
    blob,
    width: sw,
    height: sh,
    filename: buildOutputFilename(item.name, 'cropped', mime),
    mime,
  };
}

export function drawWatermarkToCanvas(canvas, item, options) {
  const {
    mode = 'text',
    text = '© PixelDesk',
    textColor = '#ffffff',
    fontSize = 36,
    logoImg = null,
    logoScale = 0.2,
    opacity = 0.55,
    position = 'bottom-right',
    rotation = -25,
    tileSpacing = 220,
  } = options;

  canvas.width = item.width;
  canvas.height = item.height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(item.img, 0, 0);

  ctx.save();
  ctx.globalAlpha = opacity;

  const scaleFactor = Math.max(item.width, item.height) / 1000;
  const computedFont = Math.max(14, Math.round(fontSize * scaleFactor));
  const pad = Math.round(28 * scaleFactor);

  const drawSingle = (cx, cy, align = 'center', baseline = 'middle') => {
    ctx.save();
    ctx.translate(cx, cy);
    if (position === 'tiled' || position === 'center') {
      ctx.rotate((rotation * Math.PI) / 180);
    }

    if (mode === 'text' && text.trim()) {
      ctx.font = `600 ${computedFont}px Inter, system-ui, sans-serif`;
      ctx.textAlign = align;
      ctx.textBaseline = baseline;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
      ctx.shadowBlur = 6;
      ctx.fillStyle = textColor;
      ctx.fillText(text, 0, 0);
    } else if (mode === 'logo' && logoImg) {
      const targetW = Math.max(24, item.width * logoScale);
      const targetH = (logoImg.naturalHeight / logoImg.naturalWidth) * targetW;
      let dx = -targetW / 2;
      let dy = -targetH / 2;
      if (align === 'left') dx = 0;
      if (align === 'right') dx = -targetW;
      if (baseline === 'top') dy = 0;
      if (baseline === 'bottom') dy = -targetH;
      ctx.drawImage(logoImg, dx, dy, targetW, targetH);
    }
    ctx.restore();
  };

  if (position === 'tiled') {
    const step = Math.max(90, Math.round(tileSpacing * scaleFactor));
    for (let y = -step; y < item.height + step; y += step) {
      for (let x = -step; x < item.width + step; x += step) {
        drawSingle(x, y, 'center', 'middle');
      }
    }
  } else {
    const coords = {
      'top-left': [pad, pad, 'left', 'top'],
      'top-right': [item.width - pad, pad, 'right', 'top'],
      center: [item.width / 2, item.height / 2, 'center', 'middle'],
      'bottom-left': [pad, item.height - pad, 'left', 'bottom'],
      'bottom-right': [item.width - pad, item.height - pad, 'right', 'bottom'],
    };
    const [cx, cy, align, baseline] = coords[position] || coords['bottom-right'];
    drawSingle(cx, cy, align, baseline);
  }

  ctx.restore();
}

export async function applyWatermark(item, options) {
  const mime = pickMime(options.format || 'auto', item.type);
  const canvas = document.createElement('canvas');
  drawWatermarkToCanvas(canvas, item, options);
  const blob = await canvasToBlob(canvas, mime, 0.92);
  return {
    blob,
    width: canvas.width,
    height: canvas.height,
    filename: buildOutputFilename(item.name, 'watermarked', mime),
    mime,
  };
}

export function drawFilteredToCanvas(canvas, item, filters) {
  const {
    brightness = 100,
    contrast = 100,
    saturate = 100,
    grayscale = 0,
    sepia = 0,
    blur = 0,
  } = filters;

  canvas.width = item.width;
  canvas.height = item.height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) grayscale(${grayscale}%) sepia(${sepia}%) blur(${blur}px)`;
  ctx.drawImage(item.img, 0, 0);
  ctx.filter = 'none';
}

export async function applyFilters(item, options) {
  const mime = pickMime(options.format || 'auto', item.type);
  const canvas = document.createElement('canvas');
  drawFilteredToCanvas(canvas, item, options);
  const blob = await canvasToBlob(canvas, mime, 0.92);
  return {
    blob,
    width: canvas.width,
    height: canvas.height,
    filename: buildOutputFilename(item.name, 'edited', mime),
    mime,
  };
}

export function drawRoundFrameToCanvas(canvas, item, options) {
  const { radius = 24, circle = false, padding = 0, bgColor = 'transparent' } = options;

  const baseW = circle ? Math.min(item.width, item.height) : item.width;
  const baseH = circle ? Math.min(item.width, item.height) : item.height;
  const outW = baseW + padding * 2;
  const outH = baseH + padding * 2;

  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, outW, outH);

  if (bgColor !== 'transparent') {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, outW, outH);
  }

  ctx.save();
  const r = circle ? Math.min(baseW, baseH) / 2 : Math.min(radius, baseW / 2, baseH / 2);
  const x = padding;
  const y = padding;

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + baseW, y, x + baseW, y + baseH, r);
  ctx.arcTo(x + baseW, y + baseH, x, y + baseH, r);
  ctx.arcTo(x, y + baseH, x, y, r);
  ctx.arcTo(x, y, x + baseW, y, r);
  ctx.closePath();
  ctx.clip();

  if (circle) {
    const sx = (item.width - baseW) / 2;
    const sy = (item.height - baseH) / 2;
    ctx.drawImage(item.img, sx, sy, baseW, baseH, x, y, baseW, baseH);
  } else {
    ctx.drawImage(item.img, x, y, baseW, baseH);
  }
  ctx.restore();
}

export async function applyRoundFrame(item, options) {
  const mime = options.bgColor === 'transparent' ? 'image/png' : pickMime(options.format || 'image/png', item.type);
  const canvas = document.createElement('canvas');
  drawRoundFrameToCanvas(canvas, item, options);
  const blob = await canvasToBlob(canvas, mime, 0.92);
  return {
    blob,
    width: canvas.width,
    height: canvas.height,
    filename: buildOutputFilename(item.name, 'framed', mime),
    mime,
  };
}

export function drawBlurRegionsToCanvas(canvas, item, { regions = [], mode = 'pixelate', intensity = 16 }) {
  canvas.width = item.width;
  canvas.height = item.height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(item.img, 0, 0);

  for (const reg of regions) {
    const rx = Math.round(reg.x * item.width);
    const ry = Math.round(reg.y * item.height);
    const rw = Math.max(1, Math.round(reg.w * item.width));
    const rh = Math.max(1, Math.round(reg.h * item.height));

    ctx.save();
    ctx.beginPath();
    ctx.rect(rx, ry, rw, rh);
    ctx.clip();

    if (mode === 'blur') {
      ctx.filter = `blur(${Math.max(4, intensity)}px)`;
      ctx.drawImage(item.img, 0, 0);
      ctx.filter = 'none';
    } else {
      // Pixelate by downscaling region into an offscreen canvas then upscaling without smoothing
      const blockSize = Math.max(4, Math.round(intensity));
      const smallW = Math.max(1, Math.floor(rw / blockSize));
      const smallH = Math.max(1, Math.floor(rh / blockSize));
      const temp = document.createElement('canvas');
      temp.width = smallW;
      temp.height = smallH;
      const tCtx = temp.getContext('2d');
      tCtx.drawImage(item.img, rx, ry, rw, rh, 0, 0, smallW, smallH);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(temp, 0, 0, smallW, smallH, rx, ry, rw, rh);
      ctx.imageSmoothingEnabled = true;
    }
    ctx.restore();
  }
}

export async function applyBlurRegions(item, options) {
  const mime = pickMime(options.format || 'auto', item.type);
  const canvas = document.createElement('canvas');
  drawBlurRegionsToCanvas(canvas, item, options);
  const blob = await canvasToBlob(canvas, mime, 0.92);
  return {
    blob,
    width: canvas.width,
    height: canvas.height,
    filename: buildOutputFilename(item.name, 'redacted', mime),
    mime,
  };
}

export function drawTextCaptionToCanvas(canvas, item, options) {
  const {
    text = 'Your caption here',
    position = 'bottom',
    fontSize = 44,
    textColor = '#ffffff',
    strokeColor = '#0f172a',
    showBackground = false,
  } = options;

  canvas.width = item.width;
  canvas.height = item.height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(item.img, 0, 0);

  if (!text.trim()) return;

  const scaleFactor = Math.max(item.width, item.height) / 1000;
  const computedFont = Math.max(16, Math.round(fontSize * scaleFactor));
  const pad = Math.round(36 * scaleFactor);

  ctx.save();
  ctx.font = `700 ${computedFont}px Inter, system-ui, sans-serif`;
  ctx.textAlign = 'center';

  const lines = text.split('\n');
  const lineHeight = computedFont * 1.25;
  const totalHeight = lines.length * lineHeight;

  let startY = item.height - pad - totalHeight + lineHeight * 0.8;
  if (position === 'top') {
    startY = pad + lineHeight * 0.8;
  } else if (position === 'center') {
    startY = (item.height - totalHeight) / 2 + lineHeight * 0.8;
  }

  if (showBackground) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
    const barY = position === 'top' ? 0 : position === 'center' ? (item.height - totalHeight) / 2 - pad / 2 : item.height - totalHeight - pad * 1.3;
    ctx.fillRect(0, Math.max(0, barY), item.width, totalHeight + pad * 1.3);
  }

  lines.forEach((line, idx) => {
    const y = startY + idx * lineHeight;
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(2, computedFont * 0.14);
    ctx.strokeStyle = strokeColor;
    ctx.strokeText(line, item.width / 2, y);
    ctx.fillStyle = textColor;
    ctx.fillText(line, item.width / 2, y);
  });

  ctx.restore();
}

export async function applyTextCaption(item, options) {
  const mime = pickMime(options.format || 'auto', item.type);
  const canvas = document.createElement('canvas');
  drawTextCaptionToCanvas(canvas, item, options);
  const blob = await canvasToBlob(canvas, mime, 0.92);
  return {
    blob,
    width: canvas.width,
    height: canvas.height,
    filename: buildOutputFilename(item.name, 'captioned', mime),
    mime,
  };
}

export async function stripMetadata(item, { format = 'auto' }) {
  const mime = pickMime(format, item.type);
  const canvas = document.createElement('canvas');
  canvas.width = item.width;
  canvas.height = item.height;
  const ctx = canvas.getContext('2d');
  if (mime === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(item.img, 0, 0);
  const blob = await canvasToBlob(canvas, mime, 0.94);
  return {
    blob,
    width: canvas.width,
    height: canvas.height,
    filename: buildOutputFilename(item.name, 'clean', mime),
    mime,
  };
}
