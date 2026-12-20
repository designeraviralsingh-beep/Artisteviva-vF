const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function stripControlChars(value: string, preserveNewlinesAndTabs: boolean): string {
  let out = '';
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code === 127 || (code < 32 && !(preserveNewlinesAndTabs && (code === 9 || code === 10 || code === 13)))) {
      continue;
    }
    out += value[i];
  }
  return out;
}

/**
 * Strips HTML tags, angle brackets, null bytes, and control characters
 * from user-supplied text fields to prevent stored XSS and injection payloads.
 */
export function sanitizePlainText(input: unknown, maxLength = 2000): string {
  if (input === null || input === undefined) return '';
  let str = stripControlChars(String(input), true);
  // Strip HTML/script tags and any stray angle brackets
  str = str.replace(/<[^>]*>?/gm, '').replace(/[<>]/g, '');
  str = str.trim();
  if (maxLength > 0 && str.length > maxLength) {
    str = str.slice(0, maxLength);
  }
  return str;
}

export function sanitizeEmail(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const clean = input.trim().toLowerCase();
  if (!clean || clean.length > 254 || !EMAIL_REGEX.test(clean)) {
    return null;
  }
  return clean;
}

export function sanitizePhone(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[^\d+\-\s()]/g, '')
    .trim()
    .slice(0, 25);
}

/**
 * Allows only http://, https://, safe relative paths (/uploads/...),
 * or safe base64 image Data URLs (only when explicitly allowed).
 * Strictly blocks javascript:, vbscript:, data:text/html, and protocol-relative // URLs.
 */
export function sanitizeSafeUrl(
  input: unknown,
  options: { allowRelative?: boolean; allowDataImage?: boolean } = {}
): string {
  if (typeof input !== 'string') return '';
  const trimmed = stripControlChars(input, false).trim();
  if (!trimmed) return '';

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:') ||
    lower.startsWith('//')
  ) {
    return '';
  }

  if (options.allowDataImage && /^data:image\/(jpeg|png|webp|gif|avif);base64,[a-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }

  if (options.allowRelative !== false && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed.slice(0, 1024);
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString().slice(0, 2048);
    }
  } catch {
    return '';
  }

  return '';
}

export function sanitizeUrlArray(
  inputs: unknown,
  maxItems = 12,
  options: { allowRelative?: boolean; allowDataImage?: boolean } = { allowRelative: true, allowDataImage: true }
): string[] {
  if (!Array.isArray(inputs)) return [];
  const out: string[] = [];
  for (const item of inputs) {
    const clean = sanitizeSafeUrl(item, options);
    if (clean) {
      out.push(clean);
      if (out.length >= maxItems) break;
    }
  }
  return out;
}

export function safeErrorMessage(err: unknown, fallback: string): string {
  if (process.env.NODE_ENV !== 'production' && err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}
