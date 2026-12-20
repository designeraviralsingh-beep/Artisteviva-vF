import { NextResponse } from 'next/server';
import { getProjectRequestById, addProjectRequestReview } from '@/lib/db';
import { getCustomerSession, getOwnerSession } from '@/lib/auth';
import { applyRateLimit } from '@/lib/rateLimit';
import { safeErrorMessage, sanitizePlainText } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const rateLimited = applyRateLimit(request, {
    bucket: 'project-review',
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
        { error: 'Authentication required. Please sign in to submit a project review.' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const existing = getProjectRequestById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Project request not found' }, { status: 404 });
    }

    if (
      customerSession.isAuthenticated &&
      customerSession.user &&
      !ownerSession.isAuthenticated &&
      customerSession.user.email.trim().toLowerCase() !== existing.customerEmail.trim().toLowerCase()
    ) {
      return NextResponse.json(
        { error: 'Access denied. You can only review your own project requests.' },
        { status: 403 }
      );
    }

    if (existing.status !== 'completed') {
      return NextResponse.json(
        { error: 'Reviews can only be submitted for delivered and completed projects.' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const rating = Number(body.rating);
    const comment = sanitizePlainText(body.comment, 2000);

    if (!rating || isNaN(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'Please provide a valid rating between 1 and 5 stars.' },
        { status: 400 }
      );
    }

    if (!comment) {
      return NextResponse.json({ error: 'Please write a review comment.' }, { status: 400 });
    }

    const updated = addProjectRequestReview(id, {
      rating,
      comment,
    });

    return NextResponse.json({
      success: true,
      message: 'Thank you! Your review has been recorded.',
      projectRequest: updated,
    });
  } catch (error: any) {
    console.error('Error submitting review for project request:', error);
    return NextResponse.json(
      { error: safeErrorMessage(error, 'Failed to submit review') },
      { status: 500 }
    );
  }
}
