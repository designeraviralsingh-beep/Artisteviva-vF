import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { toggleArtistFeatured } from '@/lib/db';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const { isFeatured } = await req.json();

  const updated = toggleArtistFeatured(id, Boolean(isFeatured));
  if (!updated) {
    return NextResponse.json({ error: 'Artist not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, artist: updated });
}
