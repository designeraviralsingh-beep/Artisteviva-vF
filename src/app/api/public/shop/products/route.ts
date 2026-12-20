import { NextResponse } from 'next/server';
import { getAllShopProducts } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const inStockOnly = searchParams.get('inStockOnly') === 'true';

    let products = getAllShopProducts({ status: 'published', inStockOnly });

    if (category && category !== 'All Works') {
      products = products.filter(p => p.category === category || p.artStyleName === category);
    }

    return NextResponse.json(
      { success: true, products },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch products' }, { status: 500 });
  }
}
