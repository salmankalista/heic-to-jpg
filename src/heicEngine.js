import { t } from './i18n.js';

let heicModulePromise = null;

function loadHeicModule() {
  if (!heicModulePromise) {
    heicModulePromise = import('heic-to');
  }
  return heicModulePromise;
}

const MAX_CANVAS_SIDE = 16384;
const MAX_CANVAS_AREA = 16777216 * 4; // ~67 MP safe browser ceiling

/**
 * Check whether a File looks like a HEIC/HEIF image by extension or container header.
 * @param {File} file
 */
export async function validateHeicFile(file) {
  if (!file || file.size === 0) {
    return { valid: false, reason: t('errEmptyFile') };
  }

  const lowerName = file.name.toLowerCase();
  const hasHeicExt = lowerName.endsWith('.heic') || lowerName.endsWith('.heif');
  const hasHeicMime =
    file.type === 'image/heic' ||
    file.type === 'image/heif' ||
    file.type === 'image/heic-sequence' ||
    file.type === 'image/heif-sequence';

  let headerMatched = false;
  try {
    const { isHeic } = await loadHeicModule();
    headerMatched = await isHeic(file);
  } catch {
    headerMatched = false;
  }

  if (!headerMatched && !hasHeicExt && !hasHeicMime) {
    return {
      valid: false,
      reason: t('errNotHeic'),
    };
  }

  return { valid: true, headerMatched };
}

/**
 * Compute target width/height respecting optional max-side limit and browser canvas limits.
 * @param {number} srcWidth
 * @param {number} srcHeight
 * @param {number} maxDimension 0 means keep original dimensions
 */
function computeTargetDimensions(srcWidth, srcHeight, maxDimension) {
  let scale = 1;
  const longestSide = Math.max(srcWidth, srcHeight);

  if (maxDimension > 0 && longestSide > maxDimension) {
    scale = maxDimension / longestSide;
  }

  let width = Math.max(1, Math.round(srcWidth * scale));
  let height = Math.max(1, Math.round(srcHeight * scale));

  // Clamp if source exceeds browser canvas safety limits
  let clamped = false;
  if (width > MAX_CANVAS_SIDE || height > MAX_CANVAS_SIDE) {
    const sideRatio = Math.min(MAX_CANVAS_SIDE / width, MAX_CANVAS_SIDE / height);
    width = Math.max(1, Math.floor(width * sideRatio));
    height = Math.max(1, Math.floor(height * sideRatio));
    clamped = true;
  }

  if (width * height > MAX_CANVAS_AREA) {
    const areaRatio = Math.sqrt(MAX_CANVAS_AREA / (width * height));
    width = Math.max(1, Math.floor(width * areaRatio));
    height = Math.max(1, Math.floor(height * areaRatio));
    clamped = true;
  }

  return {
    width,
    height,
    resized: width !== srcWidth || height !== srcHeight,
    clamped,
  };
}

/**
 * Convert an HTMLCanvasElement to a JPEG Blob.
 * @param {HTMLCanvasElement} canvas
 * @param {number} quality01
 * @returns {Promise<Blob>}
 */
function canvasToJpegBlob(canvas, quality01) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(t('errCanvasBlob')));
          return;
        }
        resolve(blob);
      },
      'image/jpeg',
      quality01
    );
  });
}

/**
 * Decode a HEIC/HEIF File and encode it to JPG in the browser.
 * @param {File} file
 * @param {{ maxDimension?: number, quality?: number }} options
 */
export async function convertHeicToJpeg(file, { maxDimension = 0, quality = 92 } = {}) {
  const quality01 = Math.min(1, Math.max(0.1, quality / 100));
  const { heicTo } = await loadHeicModule();
  const bitmap = await heicTo({
    blob: file,
    type: 'bitmap',
  });

  try {
    const originalWidth = bitmap.width;
    const originalHeight = bitmap.height;
    const target = computeTargetDimensions(originalWidth, originalHeight, maxDimension);

    const canvas = document.createElement('canvas');
    canvas.width = target.width;
    canvas.height = target.height;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      throw new Error(t('errCanvasContext'));
    }

    // Fill white background before drawing so any transparent HEIC pixels become clean white in JPG
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, target.width, target.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, target.width, target.height);

    const blob = await canvasToJpegBlob(canvas, quality01);

    // Release canvas backing memory promptly
    canvas.width = 0;
    canvas.height = 0;

    return {
      blob,
      width: target.width,
      height: target.height,
      originalWidth,
      originalHeight,
      resized: target.resized,
      clamped: target.clamped,
      size: blob.size,
    };
  } finally {
    if (typeof bitmap.close === 'function') {
      bitmap.close();
    }
  }
}
