import crypto from 'node:crypto';
import {
  createAdminSession,
  getAdminSession,
  deleteAdminSession,
  createCustomerSessionRecord,
  getCustomerSessionRecord,
  deleteCustomerSessionRecord,
  hashCustomerPassword,
  verifyCustomerPassword,
  type PublicCustomerUser,
} from './db.ts';

export const SESSION_COOKIE_NAME = 'av_admin_session';
export const CUSTOMER_SESSION_COOKIE_NAME = 'av_customer_session';

export { hashCustomerPassword as hashPassword, verifyCustomerPassword as verifyPassword };

// Configurable Owner credentials via Environment Variables
export function getOwnerConfig() {
  const email = process.env.ADMIN_EMAIL || 'owner@artisteviva.com';
  const passwordHash = process.env.ADMIN_PASSWORD_HASH || '';
  const password = process.env.ADMIN_PASSWORD || 'ArtisteViva@Owner2026!';
  return { email, password, passwordHash };
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

export function verifyOwnerCredentials(inputEmail: string, inputPass: string): boolean {
  const { email, password, passwordHash } = getOwnerConfig();
  if (!inputEmail || !inputPass) return false;

  const normalizedInputEmail = inputEmail.trim().toLowerCase();
  const normalizedConfigEmail = email.trim().toLowerCase();
  const isEmailMatch = timingSafeStringEqual(normalizedInputEmail, normalizedConfigEmail);

  const isPasswordMatch = passwordHash
    ? verifyCustomerPassword(inputPass, passwordHash)
    : timingSafeStringEqual(inputPass, password);

  return isEmailMatch && isPasswordMatch;
}

export function createOwnerSession(email: string): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  createAdminSession(tokenHash, email, expiresAt);
  return rawToken;
}

export async function getOwnerSession(): Promise<{ isAuthenticated: boolean; email?: string }> {
  try {
    const { cookies } = await import('next/headers');
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) {
      return { isAuthenticated: false };
    }

    const tokenHash = hashToken(token);
    const session = getAdminSession(tokenHash);

    if (!session) {
      return { isAuthenticated: false };
    }

    return { isAuthenticated: true, email: session.email };
  } catch (err) {
    return { isAuthenticated: false };
  }
}

export async function destroyOwnerSession() {
  try {
    const { cookies } = await import('next/headers');
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (token) {
      const tokenHash = hashToken(token);
      deleteAdminSession(tokenHash);
    }
  } catch (err) {
    // Ignore error
  }
}

export function createCustomerSession(userId: string, email: string, rememberMe = true): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const ttlMs = (rememberMe ? 30 : 1) * 24 * 60 * 60 * 1000;
  const expiresAt = new Date(Date.now() + ttlMs).toISOString();

  createCustomerSessionRecord(tokenHash, userId, email, expiresAt);
  return rawToken;
}

export async function getCustomerSession(): Promise<{
  isAuthenticated: boolean;
  user?: PublicCustomerUser;
}> {
  try {
    const { cookies } = await import('next/headers');
    const cookieStore = await cookies();
    const token = cookieStore.get(CUSTOMER_SESSION_COOKIE_NAME)?.value;
    if (!token) {
      return { isAuthenticated: false };
    }

    const tokenHash = hashToken(token);
    const record = getCustomerSessionRecord(tokenHash);
    if (!record) {
      return { isAuthenticated: false };
    }

    return { isAuthenticated: true, user: record.user };
  } catch {
    return { isAuthenticated: false };
  }
}

export async function destroyCustomerSession(): Promise<void> {
  try {
    const { cookies } = await import('next/headers');
    const cookieStore = await cookies();
    const token = cookieStore.get(CUSTOMER_SESSION_COOKIE_NAME)?.value;
    if (token) {
      const tokenHash = hashToken(token);
      deleteCustomerSessionRecord(tokenHash);
    }
  } catch {
    // Ignore error
  }
}
