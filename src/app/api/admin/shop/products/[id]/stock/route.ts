import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { toggleShopProductStock, getShopProductById } from '@/lib/db';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  try {
    const body = await req.json();
    const isOutOfStock = Boolean(body.isOutOfStock);
    const updated = toggleShopProductStock(id, isOutOfStock);
    if (!updated) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, product: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update stock status' }, { status: 500 });
  }
}
