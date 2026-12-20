import { NextResponse } from 'next/server';
import {
  CUSTOMER_SESSION_COOKIE_NAME,
  destroyCustomerSession,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST() {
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
