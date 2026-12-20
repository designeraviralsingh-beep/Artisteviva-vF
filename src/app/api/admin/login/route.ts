import { NextResponse } from 'next/server';
import { verifyOwnerCredentials, createOwnerSession, SESSION_COOKIE_NAME } from '@/lib/auth';
import { applyRateLimit } from '@/lib/rateLimit';
import { safeErrorMessage, sanitizeEmail } from '@/lib/security';

export async function POST(req: Request) {
  const rateLimited = applyRateLimit(req, {
    bucket: 'admin-login',
    limit: 20,
    windowMs: 15 * 60 * 1000,
  });
  if (rateLimited) return rateLimited;

  try {
    const body = await req.json();
    const email = sanitizeEmail(body?.email);
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const isValid = verifyOwnerCredentials(email, password);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid owner credentials' }, { status: 401 });
    }

    const token = createOwnerSession(email);
    const response = NextResponse.json({ success: true, email });

    response.cookies.set({
      name: SESSION_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return response;
  } catch (err: any) {
    return NextResponse.json(
      { error: safeErrorMessage(err, 'Authentication error') },
      { status: 500 }
    );
  }
}
