import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { updateArtistStatus, getArtistById } from '@/lib/db';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const { status } = await req.json();

  if (!['published', 'draft', 'unpublished', 'archived'].includes(status)) {
    return NextResponse.json({ error: 'Invalid status value' }, { status: 400 });
  }

  const updated = updateArtistStatus(id, status);
  if (!updated) {
    return NextResponse.json({ error: 'Artist not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, artist: updated });
}
