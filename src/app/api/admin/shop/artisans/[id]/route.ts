import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getShopArtisanById, updateShopArtisan, deleteShopArtisan } from '@/lib/db';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const artisan = getShopArtisanById(id);
  if (!artisan) {
    return NextResponse.json({ error: 'Artisan not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, artisan });
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  try {
    const data = await req.json();
    const updated = updateShopArtisan(id, data);
    if (!updated) {
      return NextResponse.json({ error: 'Artisan not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, artisan: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update artisan' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  deleteShopArtisan(id);
  return NextResponse.json({ success: true, message: 'Artisan removed' });
}
