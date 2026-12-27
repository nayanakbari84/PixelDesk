import JSZip from 'jszip';

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, i);
  return `${value >= 10 || i === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[i]}`;
}

export function getExtensionForMime(mime) {
  switch (mime) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    default:
      return 'png';
  }
}

export function buildOutputFilename(originalName, suffix, mime) {
  const base = originalName.replace(/\.[^.]+$/, '');
  const ext = getExtensionForMime(mime);
  return suffix ? `${base}-${suffix}.${ext}` : `${base}.${ext}`;
}

export function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        file,
        name: file.name,
        size: file.size,
        type: file.type || 'image/png',
        width: img.naturalWidth,
        height: img.naturalHeight,
        url,
        img,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not load "${file.name}". Please choose a valid image.`));
    };
    img.src = url;
  });
}

export function canvasToBlob(canvas, mimeType = 'image/png', quality = 0.9) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to export image from canvas.'));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadAsZip(items, zipFilename = 'pixeldesk-images.zip') {
  const zip = new JSZip();
  items.forEach(({ blob, filename }) => {
    zip.file(filename, blob);
  });
  const content = await zip.generateAsync({ type: 'blob' });
  downloadBlob(content, zipFilename);
}

export async function createSampleImageFile() {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');

  // Clean architectural/landscape sample illustration
  const sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, '#3b82f6');
  sky.addColorStop(1, '#bfdbfe');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1200, 800);

  // Sun
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(920, 180, 72, 0, Math.PI * 2);
  ctx.fill();

  // Distant hills
  ctx.fillStyle = '#60a5fa';
  ctx.beginPath();
  ctx.moveTo(0, 500);
  ctx.quadraticCurveTo(280, 360, 620, 470);
  ctx.quadraticCurveTo(920, 560, 1200, 420);
  ctx.lineTo(1200, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();

  // Foreground hills
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.moveTo(0, 590);
  ctx.quadraticCurveTo(380, 490, 760, 580);
  ctx.quadraticCurveTo(1000, 630, 1200, 540);
  ctx.lineTo(1200, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();

  // Simple cabin silhouette
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(240, 505, 110, 75);
  ctx.beginPath();
  ctx.moveTo(225, 505);
  ctx.lineTo(295, 455);
  ctx.lineTo(365, 505);
  ctx.closePath();
  ctx.fill();

  // Warm window
  ctx.fillStyle = '#fde047';
  ctx.fillRect(280, 528, 30, 28);

  const blob = await canvasToBlob(canvas, 'image/jpeg', 0.92);
  return new File([blob], 'sample-landscape.jpg', { type: 'image/jpeg' });
}
