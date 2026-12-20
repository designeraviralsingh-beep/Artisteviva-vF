import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getAllProjectRequests, getProjectRequestStats } from '@/lib/db';
import { safeErrorMessage } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner session required.' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;

    const projectRequests = getAllProjectRequests(status);
    const stats = getProjectRequestStats();

    return NextResponse.json({
      success: true,
      projectRequests,
      stats,
    });
  } catch (error: any) {
    console.error('Error fetching admin project requests:', error);
    return NextResponse.json(
      { error: safeErrorMessage(error, 'Failed to fetch project requests') },
      { status: 500 }
    );
  }
}
