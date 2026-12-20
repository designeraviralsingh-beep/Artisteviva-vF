import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getAllReviews, createReview } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const session = await getOwnerSession();
    if (!session.isAuthenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || undefined;

    const reviews = getAllReviews(status);
    return NextResponse.json({ success: true, reviews });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch reviews' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getOwnerSession();
    if (!session.isAuthenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    if (!body.authorName || !body.reviewText) {
      return NextResponse.json({ error: 'Author name and review text are required' }, { status: 400 });
    }

    const review = createReview({
      targetType: body.targetType || 'general',
      targetId: body.targetId,
      targetSlug: body.targetSlug,
      targetTitle: body.targetTitle,
      authorName: body.authorName,
      authorLocation: body.authorLocation,
      rating: body.rating || 5,
      reviewText: body.reviewText,
      photos: body.photos || [],
      status: body.status || 'published',
    });

    return NextResponse.json({ success: true, review }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create review' }, { status: 500 });
  }
}
