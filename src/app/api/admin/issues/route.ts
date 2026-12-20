import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getOrderIssues } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const session = await getOwnerSession();
    if (!session.isAuthenticated) {
      return NextResponse.json({ error: 'Unauthorized. Owner session required.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || 'all';
    const search = searchParams.get('search') || '';
    const orderId = searchParams.get('orderId') || undefined;

    const issues = getOrderIssues({ status, search, orderId });

    const pendingCount = issues.filter((i) => i.status === 'pending').length;
    const resolvedCount = issues.filter((i) => i.status === 'resolved').length;

    return NextResponse.json({
      success: true,
      issues,
      stats: {
        total: issues.length,
        pending: pendingCount,
        resolved: resolvedCount,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch issues' }, { status: 500 });
  }
}
