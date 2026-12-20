import { NextRequest, NextResponse } from 'next/server';
import {
  createCustomerUser,
  getCustomerUserByEmail,
  toPublicCustomerUser,
  verifyCustomerPassword,
} from '@/lib/db';
import {
  CUSTOMER_SESSION_COOKIE_NAME,
  createCustomerSession,
  destroyCustomerSession,
  getCustomerSession,
} from '@/lib/auth';
import { applyRateLimit } from '@/lib/rateLimit';
import {
  safeErrorMessage,
  sanitizePhone,
  sanitizePlainText,
} from '@/lib/security';

export const dynamic = 'force-dynamic';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function applySessionCookie(
  response: NextResponse,
  token: string,
  rememberMe: boolean
) {
  response.cookies.set({
    name: CUSTOMER_SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60,
  });

  // Clear legacy forgeable email cookie if present
  response.cookies.set({
    name: 'av_customer_email',
    value: '',
    path: '/',
    maxAge: 0,
  });
}

export async function POST(request: NextRequest) {
  const rateLimited = applyRateLimit(request, {
    bucket: 'customer-auth',
    limit: 30,
    windowMs: 15 * 60 * 1000,
  });
  if (rateLimited) return rateLimited;

  try {
    const body = await request.json();
    const {
      mode: rawMode,
      email,
      password,
      confirmPassword,
      name,
      role,
      phone,
      rememberMe = true,
    } = body || {};

    const mode =
      rawMode === 'signup' || rawMode === 'register' ? 'signup' : 'signin';

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return NextResponse.json(
        { error: 'A valid email address is required.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!password || typeof password !== 'string' || !password.trim()) {
      return NextResponse.json(
        { error: 'Password is required.' },
        { status: 400 }
      );
    }

    if (mode === 'signup') {
      const cleanName = sanitizePlainText(name, 100);
      if (cleanName.length < 2) {
        return NextResponse.json(
          { error: 'Please enter your full name (at least 2 characters).' },
          { status: 400 }
        );
      }

      if (password.length < 6 || password.length > 128) {
        return NextResponse.json(
          { error: 'Password must be between 6 and 128 characters long.' },
          { status: 400 }
        );
      }

      if (
        confirmPassword !== undefined &&
        password !== String(confirmPassword)
      ) {
        return NextResponse.json(
          { error: 'Passwords do not match.' },
          { status: 400 }
        );
      }

      const existing = getCustomerUserByEmail(cleanEmail);
      if (existing) {
        return NextResponse.json(
          {
            error:
              'An account with this email already exists. Please sign in with your password.',
          },
          { status: 409 }
        );
      }

      const userRole = role === 'artist' ? 'artist' : 'customer';
      const createdUser = createCustomerUser({
        email: cleanEmail,
        name: cleanName,
        phone: sanitizePhone(phone),
        role: userRole,
        password,
      });

      const token = createCustomerSession(
        createdUser.id,
        createdUser.email,
        Boolean(rememberMe)
      );

      const response = NextResponse.json(
        {
          success: true,
          message: 'Account created successfully',
          user: createdUser,
        },
        { status: 201 }
      );

      applySessionCookie(response, token, Boolean(rememberMe));
      return response;
    }

    // Sign In mode: ONLY existing registered emails with a matching password can sign in
    const existing = getCustomerUserByEmail(cleanEmail);
    if (!existing) {
      return NextResponse.json(
        {
          error:
            'No account found with this email. Only registered emails can sign in — please create an account first.',
        },
        { status: 401 }
      );
    }

    const isPasswordValid = verifyCustomerPassword(
      password,
      existing.passwordHash
    );
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Incorrect password. Please check your password and try again.' },
        { status: 401 }
      );
    }

    const publicUser = toPublicCustomerUser(existing);
    const token = createCustomerSession(
      publicUser.id,
      publicUser.email,
      Boolean(rememberMe)
    );

    const response = NextResponse.json({
      success: true,
      message: 'Customer authentication successful',
      user: publicUser,
    });

    applySessionCookie(response, token, Boolean(rememberMe));
    return response;
  } catch (error: any) {
    return NextResponse.json(
      { error: safeErrorMessage(error, 'Authentication failed') },
      { status: 500 }
    );
  }
}

export async function GET() {
  const session = await getCustomerSession();
  if (!session.isAuthenticated || !session.user) {
    return NextResponse.json({ authenticated: false, user: null });
  }

  return NextResponse.json({
    authenticated: true,
    user: session.user,
  });
}

export async function DELETE() {
  await destroyCustomerSession();
  const response = NextResponse.json({ success: true });
  response.cookies.set({
    name: CUSTOMER_SESSION_COOKIE_NAME,
    value: '',
    path: '/',
    maxAge: 0,
  });
  response.cookies.set({
    name: 'av_customer_email',
    value: '',
    path: '/',
    maxAge: 0,
  });
  return response;
}
