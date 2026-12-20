import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getApplications } from '@/lib/db';

export async function GET(req: Request) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner authentication required.' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || undefined;
  const type = searchParams.get('type') || undefined;

  const applications = getApplications(status, type);
  return NextResponse.json({ success: true, applications });
}
