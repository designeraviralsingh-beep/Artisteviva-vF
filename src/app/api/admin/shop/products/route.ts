import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getAllShopProducts, createShopProduct } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: Request) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner login required.' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || undefined;
  const artisanId = searchParams.get('artisanId') || undefined;

  const products = getAllShopProducts({ status, artisanId });
  return NextResponse.json(
    { success: true, products },
    { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' } }
  );
}

export async function POST(req: Request) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner login required.' }, { status: 401 });
  }

  try {
    const data = await req.json();
    if (!data.title || !data.title.trim()) {
      return NextResponse.json({ error: 'Product title is required' }, { status: 400 });
    }
    if (!data.price) {
      return NextResponse.json({ error: 'Price is required' }, { status: 400 });
    }

    const product = createShopProduct(data);
    return NextResponse.json({ success: true, product }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create shop product' }, { status: 500 });
  }
}
