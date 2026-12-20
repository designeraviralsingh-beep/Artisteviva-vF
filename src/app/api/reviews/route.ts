import { NextResponse } from 'next/server';
import { createReview, getReviewsForTarget, getRecentCustomerReviews } from '@/lib/db';
import { getCustomerSession, getOwnerSession } from '@/lib/auth';
import { sendOwnerEventNotification } from '@/lib/notifications';
import { applyRateLimit } from '@/lib/rateLimit';
import {
  safeErrorMessage,
  sanitizePlainText,
  sanitizeUrlArray,
} from '@/lib/security';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const targetType = searchParams.get('targetType');
    const targetSlug = searchParams.get('targetSlug');
    const recent = searchParams.get('recent');
    const limitParam = searchParams.get('limit');
    const limit = Math.min(50, Math.max(1, limitParam ? parseInt(limitParam, 10) || 8 : 8));

    if (recent === 'true') {
      const reviews = getRecentCustomerReviews(limit);
      return NextResponse.json(
        { success: true, reviews },
        { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' } }
      );
    }

    if (targetType && targetSlug) {
      const reviews = getReviewsForTarget(targetType, targetSlug);
      return NextResponse.json(
        { success: true, reviews },
        { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' } }
      );
    }

    const reviews = getRecentCustomerReviews(limit);
    return NextResponse.json(
      { success: true, reviews },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: safeErrorMessage(err, 'Failed to fetch reviews') },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const rateLimited = applyRateLimit(req, {
    bucket: 'reviews-post',
    limit: 20,
    windowMs: 10 * 60 * 1000,
  });
  if (rateLimited) return rateLimited;

  try {
    const [customerSession, ownerSession] = await Promise.all([
      getCustomerSession(),
      getOwnerSession().catch(() => ({ isAuthenticated: false })),
    ]);

    if (!customerSession.isAuthenticated && !ownerSession.isAuthenticated) {
      return NextResponse.json(
        { success: false, error: 'Authentication required. Please log in with your password to submit a rating or review.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const targetType = sanitizePlainText(body.targetType, 40) || 'portrait_artist';
    const targetId = sanitizePlainText(body.targetId, 120) || 'artist_default';
    const targetSlug = sanitizePlainText(body.targetSlug, 120) || 'rajesh-kumar';
    const targetTitle = sanitizePlainText(body.targetTitle || body.artistName, 160) || 'Portrait Art';
    const authorName = sanitizePlainText(body.authorName || body.name, 100);
    const authorLocation = sanitizePlainText(body.authorLocation || body.location, 100) || 'India';
    const reviewText = sanitizePlainText(body.reviewText || body.content || body.text || body.message, 2500);
    const rating = body.rating;
    const photos = body.photos || body.images;

    if (!authorName) {
      return NextResponse.json({ success: false, error: 'Author name is required' }, { status: 400 });
    }

    if (!reviewText) {
      return NextResponse.json({ success: false, error: 'Review feedback is required' }, { status: 400 });
    }

    const numericRating = Number(rating);
    if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return NextResponse.json({ success: false, error: 'Rating must be between 1 and 5 stars' }, { status: 400 });
    }

    const sanitizedPhotos = sanitizeUrlArray(photos, 8);

    const newReview = createReview({
      targetType: targetType || 'general',
      targetId: targetId || undefined,
      targetSlug: targetSlug || undefined,
      targetTitle: targetTitle || undefined,
      authorName,
      authorLocation: authorLocation || undefined,
      rating: numericRating,
      reviewText,
      photos: sanitizedPhotos,
      status: 'pending',
      showOnPage: false,
      showOnHomepage: false,
    });

    try {
      await sendOwnerEventNotification({
        eventType: 'New Review Submitted',
        title: `New ${numericRating}★ Review Submitted for ${targetTitle}`,
        referenceId: newReview.id,
        customerName: authorName,
        customerEmail: customerSession.user?.email || undefined,
        details: `${authorName} submitted a ${numericRating}-star review for "${targetTitle}" (${targetType}).\n\n"${reviewText}"`,
        linkPath: '/admin/artists',
      });
    } catch {}

    return NextResponse.json(
      {
        success: true,
        message: 'Thank you! Your review has been submitted for owner approval and will appear once verified.',
        review: newReview,
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: safeErrorMessage(err, 'Failed to submit review') },
      { status: 500 }
    );
  }
}
