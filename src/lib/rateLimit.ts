interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as typeof globalThis & {
  __avRateLimitStore?: Map<string, RateLimitBucket>;
};

const store =
  globalForRateLimit.__avRateLimitStore ??
  (globalForRateLimit.__avRateLimitStore = new Map<string, RateLimitBucket>());

function pruneExpired(now: number) {
  if (store.size < 500) return;
  for (const [k, v] of store.entries()) {
    if (v.resetAt <= now) {
      store.delete(k);
    }
  }
}

export function getClientIp(req: Request): string {
  const cfIp = req.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;

  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }

  return 'local-client';
}

export function applyRateLimit(
  req: Request,
  options: {
    bucket: string;
    limit: number;
    windowMs: number;
    identifier?: string;
  }
): Response | null {
  const now = Date.now();
  pruneExpired(now);

  const clientKey = options.identifier || getClientIp(req);
  const storeKey = `${options.bucket}:${clientKey}`;
  const existing = store.get(storeKey);

  if (!existing || existing.resetAt <= now) {
    store.set(storeKey, {
      count: 1,
      resetAt: now + options.windowMs,
    });
    return null;
  }

  existing.count += 1;
  if (existing.count > options.limit) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return Response.json(
      {
        error: 'Too many requests. Please wait a moment before trying again.',
        retryAfterSeconds: retryAfterSec,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(retryAfterSec),
          'X-RateLimit-Limit': String(options.limit),
          'X-RateLimit-Remaining': '0',
        },
      }
    );
  }

  return null;
}
