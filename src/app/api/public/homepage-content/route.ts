import { NextResponse } from 'next/server';
import { getHomepageContent } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const content = getHomepageContent();
    return NextResponse.json(
      { success: true, content },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to load homepage content' },
      { status: 500 }
    );
  }
}
