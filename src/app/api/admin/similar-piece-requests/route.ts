import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getSimilarPieceRequests } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner access required.' }, { status: 401 });
  }

  try {
    const requests = getSimilarPieceRequests();
    return NextResponse.json({ success: true, requests });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch similar piece requests' }, { status: 500 });
  }
}
