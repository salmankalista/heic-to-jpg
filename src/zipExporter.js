import JSZip from 'jszip';

/**
 * Sanitize a filename segment for safe cross-OS downloads.
 * @param {string} rawName
 * @param {string} fallback
 */
export function sanitizeSegment(rawName, fallback = '') {
  const cleaned = String(rawName || '')
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || fallback;
}

/**
 * Strip .heic/.heif extension and sanitize base filename.
 * @param {string} fileName
 */
export function getBaseFilename(fileName) {
  const withoutExt = String(fileName || '').replace(/\.(heic|heif)$/i, '');
  return sanitizeSegment(withoutExt, 'foto');
}

/**
 * Build safe JPG filename for a converted photo, applying optional prefix.
 * @param {string} originalName
 * @param {string} prefix
 */
export function buildJpgFilename(originalName, prefix = '') {
  const base = getBaseFilename(originalName);
  const safePrefix = sanitizeSegment(prefix, '');
  return safePrefix ? `${safePrefix}_${base}.jpg` : `${base}.jpg`;
}

/**
 * Deduplicate filenames within a batch so ZIP entries never overwrite each other.
 * @param {Array<{ originalName: string }>} items
 * @param {string} prefix
 */
export function assignUniqueFilenames(items, prefix = '') {
  const seen = new Map();
  return items.map((item) => {
    const raw = buildJpgFilename(item.originalName, prefix);
    const stem = raw.replace(/\.jpg$/i, '');
    const count = seen.get(stem.toLowerCase()) || 0;
    seen.set(stem.toLowerCase(), count + 1);
    const uniqueName = count === 0 ? raw : `${stem}-${count + 1}.jpg`;
    return { item, filename: uniqueName };
  });
}

/**
 * Format byte count into readable string.
 * @param {number} bytes
 */
export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = bytes / 1024 ** idx;
  return `${idx === 0 ? val : val.toFixed(val >= 100 ? 0 : 1)} ${units[idx]}`;
}

/**
 * Trigger a browser download for a Blob without leaking object URLs.
 * @param {Blob} blob
 * @param {string} filename
 */
export function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Bundle selected converted JPG blobs into a single ZIP file and download it.
 * @param {Array<{ originalName: string, blob: Blob }>} items
 * @param {string} prefix
 * @param {(percent: number) => void} [onProgress]
 */
export async function downloadImagesAsZip(items, prefix = '', onProgress) {
  const zip = new JSZip();
  const entries = assignUniqueFilenames(items, prefix);

  for (const { item, filename } of entries) {
    // JPEG is already compressed; STORE is faster and avoids wasted CPU work.
    zip.file(filename, item.blob, { compression: 'STORE' });
  }

  const zipBlob = await zip.generateAsync(
    { type: 'blob', compression: 'STORE' },
    (metadata) => {
      if (onProgress) {
        onProgress(Math.round(metadata.percent));
      }
    }
  );

  const safePrefix = sanitizeSegment(prefix, '');
  const zipName = safePrefix ? `${safePrefix}_jpg.zip` : 'heic-to-jpg.zip';
  triggerBlobDownload(zipBlob, zipName);
}
