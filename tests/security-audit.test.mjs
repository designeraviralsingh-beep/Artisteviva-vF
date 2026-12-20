import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { hashPassword, verifyPassword, verifyOwnerCredentials } from '../src/lib/auth.ts';
import { sanitizePlainText, sanitizeSafeUrl, sanitizeEmail } from '../src/lib/security.ts';
import { saveUploadedFile } from '../src/lib/storage.ts';
import { applyRateLimit } from '../src/lib/rateLimit.ts';

async function getActivePort() {
  if (process.env.TEST_PORT) return Number(process.env.TEST_PORT);
  for (const port of [3000, 3001]) {
    try {
      const r = await fetch(`http://localhost:${port}/api/public/contact-settings`);
      if (r.ok) return port;
    } catch {}
  }
  return null;
}

test('Security Hardening: Password Hashing, Sanitization, Uploads & Rate Limiting', async (t) => {
  await t.test('Passwords use salted scrypt hashing and verify safely', () => {
    const hash1 = hashPassword('MySecurePass#2026');
    const hash2 = hashPassword('MySecurePass#2026');
    assert.notStrictEqual(hash1, hash2, 'Per-user random salt must produce unique hashes');
    assert.ok(hash1.includes(':'), 'Must store salt:derived format');
    assert.strictEqual(verifyPassword('MySecurePass#2026', hash1), true);
    assert.strictEqual(verifyPassword('WrongPass', hash1), false);
  });

  await t.test('Owner credential check handles arbitrary length inputs without RangeError', () => {
    const longInput = 'A'.repeat(200);
    assert.strictEqual(verifyOwnerCredentials(longInput, longInput), false);
    assert.strictEqual(verifyOwnerCredentials('owner@artisteviva.com', 'ArtisteViva@Owner2026!'), true);
  });

  await t.test('Input sanitizers strip XSS tags and block dangerous URL schemes', () => {
    const clean = sanitizePlainText('<script>alert(1)</script>Hello <b>World</b>');
    assert.strictEqual(clean, 'alert(1)Hello World');
    assert.ok(!clean.includes('<') && !clean.includes('>'));

    assert.strictEqual(sanitizeSafeUrl('javascript:alert(1)'), '');
    assert.strictEqual(sanitizeSafeUrl('vbscript:msgbox(1)'), '');
    assert.strictEqual(sanitizeSafeUrl('//evil.com/phish'), '');
    assert.strictEqual(sanitizeSafeUrl('https://artisteviva.com/shop'), 'https://artisteviva.com/shop');
    assert.strictEqual(sanitizeSafeUrl('/uploads/artists/pic.jpg'), '/uploads/artists/pic.jpg');
    assert.strictEqual(sanitizeEmail('  USER@Example.COM '), 'user@example.com');
    assert.strictEqual(sanitizeEmail('not-an-email'), null);
  });

  await t.test('File upload rejects spoofed MIME types via magic-byte verification', async () => {
    const fakeJpg = new File(['<html><script>alert(1)</script></html>'], 'evil.jpg', {
      type: 'image/jpeg',
    });
    const res = await saveUploadedFile(fakeJpg, 'inquiries');
    assert.strictEqual(res.success, false);
    assert.match(res.error || '', /valid image signature/i);
  });

  await t.test('Rate limiter blocks excessive requests with 429 and Retry-After', () => {
    const dummyReq = new Request('http://localhost/api/test', {
      headers: { 'x-forwarded-for': '203.0.113.99' },
    });
    const bucket = `audit-test-${Date.now()}`;
    assert.strictEqual(applyRateLimit(dummyReq, { bucket, limit: 2, windowMs: 60000 }), null);
    assert.strictEqual(applyRateLimit(dummyReq, { bucket, limit: 2, windowMs: 60000 }), null);
    const blocked = applyRateLimit(dummyReq, { bucket, limit: 2, windowMs: 60000 });
    assert.ok(blocked, 'Third request must be blocked');
    assert.strictEqual(blocked.status, 429);
    assert.ok(blocked.headers.get('Retry-After'));
  });

  await t.test('Every /api/admin/** route enforces getOwnerSession()', () => {
    const adminApiDir = path.join(process.cwd(), 'src', 'app', 'api', 'admin');
    const walk = (dir) => {
      let files = [];
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) files = files.concat(walk(full));
        else if (e.name === 'route.ts' || e.name === 'route.js') files.push(full);
      }
      return files;
    };

    for (const file of walk(adminApiDir)) {
      const rel = path.relative(adminApiDir, file).replace(/\\/g, '/');
      if (['login/route.ts', 'logout/route.ts', 'session/route.ts'].includes(rel)) continue;
      const content = fs.readFileSync(file, 'utf8');
      assert.ok(content.includes('getOwnerSession'), `Admin API route ${rel} must verify getOwnerSession()`);
    }
  });
});

test('Security Hardening: Live Server Auth, Headers & Secret Masking', async (t) => {
  const port = await getActivePort();
  if (!port) {
    console.log('   (Skipping live security audit checks — server not listening)');
    return;
  }

  const baseUrl = `http://localhost:${port}`;

  await t.test('Admin endpoints reject unauthenticated access with 401', async () => {
    const protectedEndpoints = [
      '/api/admin/settings',
      '/api/admin/payment-settings',
      '/api/admin/inquiries',
      '/api/admin/orders/custom',
      '/api/admin/orders/shop',
      '/api/admin/project-requests',
      '/api/admin/backup',
    ];
    for (const ep of protectedEndpoints) {
      const res = await fetch(`${baseUrl}${ep}`);
      assert.strictEqual(res.status, 401, `${ep} must return 401 when unauthenticated`);
    }

    const patchRes = await fetch(`${baseUrl}/api/admin/project-requests/req_seed_1`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'reject', rejectionReason: 'unauthorized test' }),
    });
    assert.strictEqual(patchRes.status, 401, 'PATCH /api/admin/project-requests/[id] must return 401');
  });

  await t.test('Customer data & upload endpoints enforce authentication', async () => {
    for (const ep of ['/api/customer/orders', '/api/project-requests', '/api/project-requests/req_seed_1']) {
      const res = await fetch(`${baseUrl}${ep}`);
      assert.strictEqual(res.status, 401, `${ep} must return 401 when unauthenticated`);
    }

    const issueRes = await fetch(`${baseUrl}/api/customer/issues`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: 'AV-ORD-00001', description: 'Unauthorized test issue' }),
    });
    assert.strictEqual(issueRes.status, 401);

    const revRes = await fetch(`${baseUrl}/api/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ authorName: 'Anon', reviewText: 'Test', rating: 5 }),
    });
    assert.strictEqual(revRes.status, 401);
  });

  await t.test('Public payment settings never expose Razorpay secret', async () => {
    const res = await fetch(`${baseUrl}/api/public/payment-settings`);
    assert.strictEqual(res.status, 200);
    const text = await res.text();
    assert.ok(!text.includes('razorpayKeySecret'), 'Public settings must not expose razorpayKeySecret');
  });

  await t.test('Security response headers are present', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.ok(res.headers.get('content-security-policy'), 'Must include Content-Security-Policy');
    assert.strictEqual(res.headers.get('x-content-type-options'), 'nosniff');
    assert.strictEqual(res.headers.get('x-frame-options'), 'SAMEORIGIN');
    assert.strictEqual(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.ok(res.headers.get('strict-transport-security'), 'Must include HSTS header');
    assert.ok(res.headers.get('permissions-policy'), 'Must include Permissions-Policy');
    assert.strictEqual(res.headers.get('x-powered-by'), null, 'X-Powered-By header must be disabled');
  });
});
