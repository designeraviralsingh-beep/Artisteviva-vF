import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getReviewById, toggleReviewHomepage, updateReviewStatus, deleteReview, publishReview } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getOwnerSession();
    if (!session.isAuthenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    let updated = getReviewById(id);
    if (!updated) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    if (body.destination || body.publishDestination) {
      const dest = body.destination || body.publishDestination;
      updated = publishReview(id, dest);
    } else {
      if (body.showOnHomepage !== undefined) {
        updated = toggleReviewHomepage(id, Boolean(body.showOnHomepage));
      }

      if (body.status !== undefined) {
        updated = updateReviewStatus(id, String(body.status));
      }
    }

    return NextResponse.json({ success: true, review: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update review' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getOwnerSession();
    if (!session.isAuthenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const success = deleteReview(id);
    if (!success) {
      return NextResponse.json({ error: 'Review not found or could not be deleted' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Review deleted successfully' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to delete review' }, { status: 500 });
  }
}
