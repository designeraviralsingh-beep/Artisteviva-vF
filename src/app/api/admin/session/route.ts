import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';

export async function GET() {
  const session = await getOwnerSession();
  return NextResponse.json(session);
}
