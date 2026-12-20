import { NextResponse } from 'next/server';
import { destroyOwnerSession, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST() {
  await destroyOwnerSession();
  const response = NextResponse.json({ success: true, message: 'Logged out successfully' });
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
