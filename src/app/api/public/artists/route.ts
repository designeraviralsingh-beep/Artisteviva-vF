import { NextResponse } from 'next/server';
import { getPublishedArtists } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const artists = getPublishedArtists();
    return NextResponse.json(
      { success: true, artists },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to load artists' }, { status: 500 });
  }
}
