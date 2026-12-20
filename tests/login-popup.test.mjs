import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Resolve port based on environment or availability
async function getActivePort() {
  if (process.env.TEST_PORT) return Number(process.env.TEST_PORT);
  const ports = [3001, 3000];
  for (const port of ports) {
    try {
      const res = await fetch(`http://localhost:${port}/api/auth/customer-login`);
      if (res.status === 200) return port;
    } catch {}
  }
  return null;
}

test('Login Popup & Password-Protected Auth: Component and State Integrity', async (t) => {
  const root = process.cwd();

  await t.test('AuthContext.jsx is properly defined and uses server session verification', () => {
    const authContextPath = path.join(root, 'src', 'context', 'AuthContext.jsx');
    assert.ok(fs.existsSync(authContextPath), 'AuthContext.jsx must exist');
    const content = fs.readFileSync(authContextPath, 'utf-8');
    assert.match(content, /export\s+const\s+useAuth\s*=/);
    assert.match(content, /export\s+function\s+AuthProvider/);
    assert.match(content, /openLoginModal/);
    assert.match(content, /closeLoginModal/);
    assert.match(content, /signIn/);
    assert.match(content, /signUp/);
    assert.match(content, /av_customer_email/);
    assert.match(content, /av_auth_change/);
    assert.ok(!content.includes('localStorage.getItem("av_customer_email")'), 'Must NOT authenticate from localStorage email');
  });

  await t.test('LoginModal.jsx enforces password auth, Sign Up password creation, and no bypasses', () => {
    const modalPath = path.join(root, 'src', 'components', 'LoginModal.jsx');
    assert.ok(fs.existsSync(modalPath), 'LoginModal.jsx must exist');
    const content = fs.readFileSync(modalPath, 'utf-8');
    assert.match(content, /Login to Start/, 'Must have "Login to Start" title and button text');
    assert.match(content, /Create Account & Start/, 'Must have Sign Up submit text');
    assert.match(content, /Create Password/, 'Must ask user to create password in Sign Up');
    assert.match(content, /Confirm Password/, 'Must confirm password in Sign Up');
    assert.match(content, /Collector \/ Client/, 'Must have Collector role tab');
    assert.match(content, /Artist \/ Artisan/, 'Must have Artist role tab');
    assert.match(content, /ritu\.kapoor@example\.com/, 'Must reference Ritu Kapoor account');
    assert.match(content, /aarav\.malhotra@example\.com/, 'Must reference Aarav Malhotra account');
    assert.match(content, /confetti/, 'Must trigger celebration confetti');
    assert.match(content, /role="dialog"/, 'Must be accessible dialog');
    assert.match(content, /aria-modal="true"/, 'Must be modal dialog');
    assert.ok(!content.includes('/admin/login'), 'Normal login must NOT contain Owner Portal link');
    assert.ok(!content.includes('Gallery Owner Portal'), 'Normal login must NOT contain Gallery Owner Portal section');
    assert.ok(!content.includes('⚡ Quick Demo Access'), 'Quick demo access buttons must be removed from login modal');
    assert.ok(!content.includes('Sign in with OTP instead'), 'Fake OTP bypass must be removed from login modal');
    assert.ok(!content.includes('Fill sample credentials'), 'One-click sample password bypass must be removed');
  });

  await t.test('StoreProvider.jsx wraps children with AuthProvider and mounts LoginModal', () => {
    const storePath = path.join(root, 'src', 'app', 'StoreProvider.jsx');
    assert.ok(fs.existsSync(storePath), 'StoreProvider.jsx must exist');
    const content = fs.readFileSync(storePath, 'utf-8');
    assert.match(content, /<AuthProvider>/);
    assert.match(content, /<LoginModal\s*\/>/);
  });

  await t.test('Header.jsx includes Login to Start button and dynamic user badge', () => {
    const headerPath = path.join(root, 'src', 'components', 'Header.jsx');
    assert.ok(fs.existsSync(headerPath), 'Header.jsx must exist');
    const content = fs.readFileSync(headerPath, 'utf-8');
    assert.match(content, /useAuth/, 'Header must import and consume useAuth');
    assert.match(content, /login-to-start-btn/, 'Header must render Login to Start button with ID');
    assert.match(content, /openLoginModal/, 'Header button must invoke openLoginModal');
    assert.match(content, /mobile-login-to-start-btn/, 'Mobile drawer must render Login to Start button');
    assert.match(content, /My Dashboard & Orders/, 'User dropdown must link to Dashboard');
    assert.match(content, /Requested Projects/, 'User dropdown must link to Requested Projects');
  });

  await t.test('Footer.jsx includes Login to Start link', () => {
    const footerPath = path.join(root, 'src', 'components', 'Footer.jsx');
    assert.ok(fs.existsSync(footerPath), 'Footer.jsx must exist');
    const content = fs.readFileSync(footerPath, 'utf-8');
    assert.match(content, /Login to Start/);
    assert.match(content, /href="\/login"/);
  });

  await t.test('Standalone /login page supports Sign In and Sign Up with password', () => {
    const loginPagePath = path.join(root, 'src', 'app', 'login', 'page.tsx');
    assert.ok(fs.existsSync(loginPagePath), 'Login page must exist');
    const content = fs.readFileSync(loginPagePath, 'utf-8');
    assert.match(content, /Login to Start/);
    assert.match(content, /Create Account & Start/);
    assert.match(content, /Create Password/);
    assert.match(content, /useAuth/);
  });
});

test('Login & Signup Security: Live Server Endpoints', async (t) => {
  const port = await getActivePort();
  if (!port) {
    console.log('   (Skipping live HTTP assertions — no dev/prod server listening on 3000/3001)');
    return;
  }

  const testEmail = `secure.collector.${Date.now()}@example.com`;
  const testPassword = 'StrongPassword#2026';

  await t.test('GET /api/auth/customer-login returns unauthenticated when logged out', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/customer-login`);
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.authenticated, false);
  });

  await t.test('POST /api/auth/customer-login rejects Sign In for non-existent email', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/customer-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'signin',
        email: `nonexistent.${Date.now()}@example.com`,
        password: 'SomePassword123',
      }),
    });
    assert.strictEqual(res.status, 401);
  });

  await t.test('POST /api/auth/customer-login rejects Sign In into existing account with wrong password', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/customer-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'signin',
        email: 'ritu.kapoor@example.com',
        password: 'wrong-password',
      }),
    });
    assert.strictEqual(res.status, 401);
  });

  await t.test('POST /api/auth/customer-login rejects Sign Up with short or missing password', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/customer-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'signup',
        name: 'Short Pass User',
        email: testEmail,
        password: '123',
      }),
    });
    assert.strictEqual(res.status, 400);
  });

  let sessionCookie = '';

  await t.test('POST /api/auth/customer-login Sign Up creates user with password and sanitizes role', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/customer-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'signup',
        email: testEmail,
        name: 'Secure Collector',
        password: testPassword,
        confirmPassword: testPassword,
        role: 'admin',
      }),
    });
    assert.strictEqual(res.status, 201);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.user.email, testEmail);
    assert.strictEqual(data.user.name, 'Secure Collector');
    assert.strictEqual(data.user.role, 'customer', 'Must sanitize non-artist roles to customer');

    const cookie = res.headers.get('set-cookie');
    assert.ok(cookie && cookie.includes('av_customer_session='), 'Must set httpOnly av_customer_session cookie');
    const match = cookie.match(/av_customer_session=([^;]+)/);
    assert.ok(match);
    sessionCookie = `av_customer_session=${match[1]}`;
  });

  await t.test('POST /api/auth/customer-login Sign Up rejects duplicate email to prevent account takeover', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/customer-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'signup',
        email: testEmail,
        name: 'Hijacker',
        password: 'HijackPassword123',
        confirmPassword: 'HijackPassword123',
      }),
    });
    assert.strictEqual(res.status, 409);
  });

  await t.test('POST /api/auth/customer-login Sign In succeeds with registered email and matching password', async () => {
    const res = await fetch(`http://localhost:${port}/api/auth/customer-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'signin',
        email: testEmail,
        password: testPassword,
      }),
    });
    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.user.email, testEmail);
  });

  await t.test('GET /api/customer/orders blocks unauthenticated access and cross-account access', async () => {
    const unauthRes = await fetch(`http://localhost:${port}/api/customer/orders?email=ritu.kapoor@example.com`);
    assert.strictEqual(unauthRes.status, 401);

    const crossRes = await fetch(`http://localhost:${port}/api/customer/orders?email=ritu.kapoor@example.com`, {
      headers: { Cookie: sessionCookie },
    });
    assert.strictEqual(crossRes.status, 403);

    const selfRes = await fetch(`http://localhost:${port}/api/customer/orders`, {
      headers: { Cookie: sessionCookie },
    });
    assert.strictEqual(selfRes.status, 200);
    const selfData = await selfRes.json();
    assert.strictEqual(selfData.customerEmail, testEmail);
  });

  await t.test('GET /login page returns 200 OK', async () => {
    const res = await fetch(`http://localhost:${port}/login`);
    assert.strictEqual(res.status, 200);
    const html = await res.text();
    assert.match(html, /Login to Start/);
  });

  await t.test('GET / homepage contains Login to Start button', async () => {
    const res = await fetch(`http://localhost:${port}/`);
    assert.strictEqual(res.status, 200);
    const html = await res.text();
    assert.match(html, /login-to-start-btn/);
  });
});
