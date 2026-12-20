import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB cap per uploaded image

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

/**
 * Verifies actual file header magic bytes rather than trusting client-supplied MIME or extension.
 */
function detectVerifiedImageType(buffer: Buffer): { mime: string; ext: string } | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: 'image/jpeg', ext: '.jpg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: '.png' };
  }

  // GIF: GIF87a / GIF89a
  const gifSig = buffer.subarray(0, 6).toString('ascii');
  if (gifSig === 'GIF87a' || gifSig === 'GIF89a') {
    return { mime: 'image/gif', ext: '.gif' };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: '.webp' };
  }

  // AVIF: ....ftypavif / ....ftypavis
  const boxType = buffer.subarray(4, 8).toString('ascii');
  const brand = buffer.subarray(8, 12).toString('ascii');
  if (boxType === 'ftyp' && (brand === 'avif' || brand === 'avis' || brand === 'mif1')) {
    return { mime: 'image/avif', ext: '.avif' };
  }

  return null;
}

export async function saveUploadedFile(
  file: File,
  subfolder = ''
): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    if (!file || !(file instanceof File)) {
      return { success: false, error: 'No valid file provided' };
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return {
        success: false,
        error: 'Invalid file type. Only JPEG, PNG, WebP, GIF, and AVIF images are permitted.',
      };
    }

    if (file.size <= 0) {
      return { success: false, error: 'Uploaded file is empty.' };
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return {
        success: false,
        error: 'Image exceeds the 10 MB maximum upload limit.',
      };
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (buffer.length > MAX_UPLOAD_BYTES) {
      return {
        success: false,
        error: 'Image exceeds the 10 MB maximum upload limit.',
      };
    }

    const verified = detectVerifiedImageType(buffer);
    if (!verified) {
      return {
        success: false,
        error: 'Uploaded file content does not match a valid image signature.',
      };
    }

    const safeSubfolder = subfolder.replace(/[^a-zA-Z0-9_-]/g, '');

    const isServerless = Boolean(
      process.env.VERCEL ||
        process.env.AWS_LAMBDA_FUNCTION_NAME ||
        process.env.LAMBDA_TASK_ROOT ||
        process.env.NOW_REGION
    );

    if (isServerless) {
      const base64 = buffer.toString('base64');
      const dataUrl = `data:${verified.mime};base64,${base64}`;
      return { success: true, url: dataUrl };
    }

    const uploadRoot = path.resolve(process.cwd(), 'public', 'uploads');
    const uploadDir = safeSubfolder ? path.resolve(uploadRoot, safeSubfolder) : uploadRoot;
    if (!uploadDir.startsWith(uploadRoot)) {
      return { success: false, error: 'Invalid upload destination.' };
    }

    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filename = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${verified.ext}`;
    const destinationPath = path.join(uploadDir, filename);
    await fs.promises.writeFile(destinationPath, buffer);

    const relativeUrl = `/uploads${safeSubfolder ? `/${safeSubfolder}` : ''}/${filename}`;
    return { success: true, url: relativeUrl };
  } catch {
    return { success: false, error: 'Failed to save uploaded file' };
  }
}
