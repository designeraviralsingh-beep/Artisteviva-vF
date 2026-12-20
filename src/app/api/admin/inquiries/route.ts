import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getAllInquiries } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner access required.' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || undefined;

    const inquiries = getAllInquiries(status);
    return NextResponse.json({
      success: true,
      inquiries,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: 'Failed to retrieve inquiries' },
      { status: 500 }
    );
  }
}
