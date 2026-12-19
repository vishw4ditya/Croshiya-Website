import imageCompression from 'browser-image-compression';

export const MAX_ORIGINAL_BYTES = 10 * 1024 * 1024; // 10 MB
export const TARGET_COMPRESSED_BYTES = 950 * 1024; // 950 KB
export const HARD_MAX_COMPRESSED_BYTES = 1024 * 1024; // 1 MB
export const MAX_DIMENSION = 1920;
export const MIN_READABLE_DIMENSION = 320;

const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Verifies actual file signature (magic bytes) so spoofed extensions/MIME types are rejected.
 */
async function detectMagicMimeType(file) {
  const headerBuffer = await file.slice(0, 16).arrayBuffer();
  const bytes = new Uint8Array(headerBuffer);
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WEBP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

/**
 * Decodes an image file in the browser to verify it is not corrupted and read its dimensions.
 */
export function readImageDimensions(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      URL.revokeObjectURL(url);
      if (!dims.width || !dims.height) {
        reject(new Error('Image has invalid dimensions and appears corrupted.'));
        return;
      }
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Corrupted or unreadable image file. Please upload another screenshot.'));
    };
    img.src = url;
  });
}

/**
 * Validates and compresses a UPI payment screenshot using Web Worker compression.
 * Preserves quality if already under target size and within 1920px.
 */
export async function validateAndCompressScreenshot(file, onProgress) {
  if (!file) {
    throw new Error('Please select a payment screenshot.');
  }

  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error('Invalid file type. Only JPG, JPEG, PNG, and WEBP screenshots are allowed.');
  }

  if (file.size > MAX_ORIGINAL_BYTES) {
    throw new Error(
      `File size (${formatBytes(file.size)}) exceeds the 10 MB maximum limit.`
    );
  }

  const magicMime = await detectMagicMimeType(file);
  if (!magicMime || !ALLOWED_MIME_TYPES.has(magicMime)) {
    throw new Error('File content is not a valid JPG, PNG, or WEBP image.');
  }

  // Verify original image is decodable / not corrupted
  const originalDims = await readImageDimensions(file);
  const maxOrigDim = Math.max(originalDims.width, originalDims.height);

  // Skip unnecessary recompression if already under 950 KB and <= 1920px
  if (file.size <= TARGET_COMPRESSED_BYTES && maxOrigDim <= MAX_DIMENSION) {
    if (onProgress) onProgress(100);
    const previewUrl = URL.createObjectURL(file);
    return {
      file,
      previewUrl,
      originalName: file.name,
      originalSize: file.size,
      compressedSize: file.size,
      compressionPercent: 0,
      mimeType: magicMime,
      width: originalDims.width,
      height: originalDims.height,
      skippedRecompression: true,
    };
  }

  // First pass: WebP output with high quality to preserve UTR & amount legibility
  const compressed = await imageCompression(file, {
    maxSizeMB: 0.92, // ~942 KB target (< 950 KB)
    maxWidthOrHeight: MAX_DIMENSION,
    useWebWorker: true,
    fileType: 'image/webp',
    initialQuality: 0.85,
    onProgress: (p) => {
      if (onProgress) onProgress(Math.min(95, Math.round(p)));
    },
  });

  // Verify compressed image is not corrupted and remains readable
  const compressedDims = await readImageDimensions(compressed);
  if (
    compressedDims.width < MIN_READABLE_DIMENSION &&
    compressedDims.height < MIN_READABLE_DIMENSION
  ) {
    throw new Error(
      'Screenshot became too small to read UTR/transaction details after compression. Please upload a clearer screenshot.'
    );
  }

  if (compressed.size > HARD_MAX_COMPRESSED_BYTES) {
    throw new Error(
      'Unable to compress screenshot below 1 MB while keeping transaction details readable. Please upload a cropped or clearer screenshot.'
    );
  }

  if (onProgress) onProgress(100);

  const baseName = file.name.replace(/\.[^.]+$/, '');
  const finalFile = new File([compressed], `${baseName}.webp`, {
    type: compressed.type || 'image/webp',
  });

  const compressionPercent = Math.max(
    0,
    Math.round(((file.size - finalFile.size) / file.size) * 100)
  );

  return {
    file: finalFile,
    previewUrl: URL.createObjectURL(finalFile),
    originalName: file.name,
    originalSize: file.size,
    compressedSize: finalFile.size,
    compressionPercent,
    mimeType: finalFile.type || 'image/webp',
    width: compressedDims.width,
    height: compressedDims.height,
    skippedRecompression: false,
  };
}
