import { NextResponse } from 'next/server';
import { getPublishedArtistBySlug } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const artist = getPublishedArtistBySlug(slug);

    if (!artist) {
      return NextResponse.json({ error: 'Artist profile not found or not published' }, { status: 404 });
    }

    return NextResponse.json(
      { success: true, artist },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' } }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to load artist profile' }, { status: 500 });
  }
}
