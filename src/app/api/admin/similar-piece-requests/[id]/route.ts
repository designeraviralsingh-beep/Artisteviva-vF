import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getInquiryById, updateSimilarPieceWorkflow, deleteInquiry } from '@/lib/db';
import { sendOwnerEventNotification } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner access required.' }, { status: 401 });
  }

  const { id } = await params;
  const item = getInquiryById(id);
  if (!item) {
    return NextResponse.json({ error: 'Similar piece request not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, request: item });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner access required.' }, { status: 401 });
  }

  const { id } = await params;
  try {
    const body = await req.json();
    const {
      action,
      quotePrice,
      approvedPrice,
      artistName,
      progressPreviewImage,
      progressStage,
      courierName,
      trackingId,
      rejectionReason,
      expectedCompletionDate,
      note,
    } = body;

    let updatePayload: Parameters<typeof updateSimilarPieceWorkflow>[1] = {
      note,
      actor: session.email || 'Owner Concierge',
    };

    if (action === 'approve') {
      const priceVal = approvedPrice != null ? Number(approvedPrice) : (quotePrice != null ? Number(quotePrice) : undefined);
      updatePayload = {
        ...updatePayload,
        workflowStatus: 'payment_pending',
        quotePrice: priceVal && priceVal > 0 ? priceVal : undefined,
        artistName: artistName || undefined,
        expectedCompletionDate: expectedCompletionDate !== undefined ? (String(expectedCompletionDate).trim() || null) : undefined,
        note: note || `Request approved${priceVal ? ` at ₹${priceVal.toLocaleString('en-IN')}` : ''}. Awaiting customer payment.`,
      };
    } else if (action === 'reject') {
      updatePayload = {
        ...updatePayload,
        workflowStatus: 'rejected',
        rejectionReason: (rejectionReason || '').trim() || 'Request declined by studio curator.',
        note: note || (rejectionReason ? `Request rejected: ${rejectionReason}` : 'Request rejected by curator.'),
      };
    } else if (action === 'quote') {
      updatePayload = {
        ...updatePayload,
        workflowStatus: 'payment_pending',
        quotePrice: typeof quotePrice === 'number' ? quotePrice : parseFloat(quotePrice) || undefined,
        artistName: artistName || undefined,
        expectedCompletionDate: expectedCompletionDate !== undefined ? (String(expectedCompletionDate).trim() || null) : undefined,
        note: note || `Approved at ₹${quotePrice} by artist ${artistName || 'Studio Master'}.`,
      };
    } else if (action === 'verify_payment') {
      updatePayload = {
        ...updatePayload,
        workflowStatus: 'in_progress',
        paymentStatus: 'verified',
        expectedCompletionDate: expectedCompletionDate !== undefined ? (String(expectedCompletionDate).trim() || null) : undefined,
        note: note || 'Escrow payment verified. Commission moved to In Progress.',
      };
    } else if (action === 'reject_payment') {
      updatePayload = {
        ...updatePayload,
        workflowStatus: 'payment_pending',
        paymentStatus: 'failed',
        note: note || 'Payment verification rejected. Customer asked to retry payment.',
      };
    } else if (action === 'update_progress') {
      updatePayload = {
        ...updatePayload,
        workflowStatus: 'in_progress',
        progressStage: progressStage || 'in_progress',
        progressPreviewImage: progressPreviewImage || undefined,
        expectedCompletionDate: expectedCompletionDate !== undefined ? (String(expectedCompletionDate).trim() || null) : undefined,
        note: note || 'Artwork progress snapshot uploaded by artist.',
      };
    } else if (action === 'update_completion_time') {
      updatePayload = {
        ...updatePayload,
        expectedCompletionDate: expectedCompletionDate !== undefined ? (String(expectedCompletionDate).trim() || null) : null,
        note: note || `Estimated artwork completion time updated to: ${expectedCompletionDate || 'Cleared'}`,
      };
    } else if (action === 'dispatch') {
      updatePayload = {
        ...updatePayload,
        workflowStatus: 'out_for_delivery',
        courierName: courierName || undefined,
        trackingId: trackingId || undefined,
        note: note || `Dispatched via ${courierName || 'Courier Partner'}. Tracking ID: ${trackingId || 'Pending'}.`,
      };
    } else if (action === 'complete') {
      updatePayload = {
        ...updatePayload,
        workflowStatus: 'completed',
        deliveryDate: body.deliveryDate || new Date().toISOString(),
        note: note || 'Order verified delivered to patron and completed.',
      };
    } else if (body.workflowStatus || expectedCompletionDate !== undefined) {
      updatePayload = {
        ...updatePayload,
        workflowStatus: body.workflowStatus,
        quotePrice: body.quotePrice,
        artistName: body.artistName,
        progressPreviewImage: body.progressPreviewImage,
        progressStage: body.progressStage,
        courierName: body.courierName,
        trackingId: body.trackingId,
        rejectionReason: body.rejectionReason,
        expectedCompletionDate: expectedCompletionDate !== undefined ? (String(expectedCompletionDate).trim() || null) : undefined,
        note: body.note,
      };
    }

    const updated = updateSimilarPieceWorkflow(id, updatePayload);
    try {
      await sendOwnerEventNotification({
        eventType: 'Similar Piece Request Updated',
        title: `Similar Piece #${id} -> ${(action || body.workflowStatus || 'updated').replace(/_/g, ' ')}`,
        referenceId: `#${id}`,
        customerName: updated.name,
        customerEmail: updated.email,
        details: updatePayload.note || 'Similar piece request workflow updated.',
        linkPath: '/admin/artists',
      });
    } catch {}
    return NextResponse.json({
      success: true,
      message: 'Workflow updated successfully.',
      request: updated,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to update similar piece request' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner access required.' }, { status: 401 });
  }

  const { id } = await params;
  const deleted = deleteInquiry(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Request not found' }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    message: 'Similar piece request deleted successfully.',
  });
}
