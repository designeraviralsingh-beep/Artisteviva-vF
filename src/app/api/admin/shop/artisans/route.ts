import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getAllShopArtisans, createShopArtisan } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: Request) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner login required.' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status') || undefined;

  const artisans = getAllShopArtisans(status);
  return NextResponse.json(
    { success: true, artisans },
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
    if (!data.name || !data.name.trim()) {
      return NextResponse.json({ error: 'Artisan / studio name is required' }, { status: 400 });
    }

    const artisan = createShopArtisan(data);
    return NextResponse.json({ success: true, artisan }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create shop artisan profile' }, { status: 500 });
  }
}
