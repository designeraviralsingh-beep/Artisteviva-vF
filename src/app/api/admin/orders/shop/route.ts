import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getShopOrders, getShopStats } from '@/lib/db';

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

    const orders = getShopOrders({ status, search });
    const stats = getShopStats();

    return NextResponse.json({
      success: true,
      orders,
      stats,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch shop orders' }, { status: 500 });
  }
}
