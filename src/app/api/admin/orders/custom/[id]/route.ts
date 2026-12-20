import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getCustomPortraitOrderById, updateCustomPortraitOrder } from '@/lib/db';
import { sendOwnerEventNotification } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getOwnerSession();
    if (!session.isAuthenticated) {
      return NextResponse.json({ error: 'Unauthorized. Owner session required.' }, { status: 401 });
    }

    const { id } = await params;
    const order = getCustomPortraitOrderById(id);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, order });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch order' }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getOwnerSession();
    if (!session.isAuthenticated) {
      return NextResponse.json({ error: 'Unauthorized. Owner session required.' }, { status: 401 });
    }

    const { id } = await params;
    const existing = getCustomPortraitOrderById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const body = await req.json();
    const { action } = body;
    const ownerEmail = session.email || 'owner@artisteviva.com';

    let updates: any = {};
    let note = body.notes || '';

    switch (action) {
      case 'approve': {
        const approvedPrice = Number(body.approvedPrice);
        if (!approvedPrice || approvedPrice <= 0) {
          return NextResponse.json({ error: 'A valid approved price is required' }, { status: 400 });
        }
        updates = {
          status: 'payment_pending',
          approvedPrice,
          approvedAt: new Date().toISOString(),
          expectedCompletionDate: body.expectedCompletionDate ? String(body.expectedCompletionDate).trim() : existing.expectedCompletionDate,
        };
        note = note || `Inquiry approved at ₹${approvedPrice.toLocaleString('en-IN')}. Awaiting customer payment.`;
        break;
      }

      case 'reject': {
        updates = {
          status: 'rejected',
          finalOutcome: 'rejected',
          rejectionReason: (body.rejectionReason || '').trim() || null,
          rejectedAt: new Date().toISOString(),
        };
        note = note || (body.rejectionReason ? `Inquiry rejected: ${body.rejectionReason}` : 'Inquiry rejected by curator');
        break;
      }

      case 'verify_payment': {
        const paymentAmount = Number(body.paymentAmount) || existing.paymentAmount || existing.approvedPrice || existing.quotedPrice;
        const transactionRef = (body.paymentTransactionRef || existing.paymentTransactionRef || `TXN-VERIFIED-${Date.now().toString().slice(-6)}`).trim();
        const paymentDate = body.paymentDate || existing.paymentDate || new Date().toISOString();

        updates = {
          status: 'confirmed',
          paymentStatus: 'verified',
          paymentAmount,
          paymentMethod: body.paymentMethod || existing.paymentMethod,
          paymentTransactionRef: transactionRef,
          razorpayOrderId: existing.razorpayOrderId,
          paymentDate,
          paymentConfirmedAt: new Date().toISOString(),
          finalOutcome: 'in_progress',
          expectedCompletionDate: body.expectedCompletionDate ? String(body.expectedCompletionDate).trim() : existing.expectedCompletionDate,
        };
        note = note || `Payment of ₹${paymentAmount.toLocaleString('en-IN')} verified & approved (Ref: ${transactionRef}). Order moved to Ongoing Artwork.`;
        break;
      }

      case 'reject_payment': {
        updates = {
          paymentStatus: 'failed',
        };
        note = note || `Payment verification rejected: ${body.notes || 'Transaction reference invalid or unconfirmed.'}`;
        break;
      }

      case 'update_progress': {
        const progress = body.progress; // 'in_progress' | 'review' | 'approved_for_dispatch'
        if (!['in_progress', 'review', 'approved_for_dispatch'].includes(progress)) {
          return NextResponse.json({ error: 'Invalid progress stage' }, { status: 400 });
        }
        updates = {
          status: progress,
          progressPreviewImage: body.progressPreviewImage || existing.progressPreviewImage,
          expectedCompletionDate: body.expectedCompletionDate || existing.expectedCompletionDate,
        };
        note = note || `Artwork progress updated to: ${progress.replace(/_/g, ' ')}`;
        break;
      }

      case 'update_completion_time': {
        const expectedCompletionDate = String(body.expectedCompletionDate || '').trim();
        updates = {
          expectedCompletionDate: expectedCompletionDate || undefined,
        };
        note = note || `Estimated artwork completion time updated to: ${expectedCompletionDate || 'N/A'}`;
        break;
      }

      case 'dispatch': {
        const courierName = (body.courierName || '').trim();
        const trackingId = (body.trackingId || '').trim();
        const dispatchDate = body.dispatchDate || new Date().toISOString();

        if (!courierName) {
          return NextResponse.json({ error: 'Courier name is required for dispatch' }, { status: 400 });
        }

        updates = {
          status: 'out_for_delivery',
          courierName,
          trackingId: trackingId || null,
          dispatchDate,
        };
        note = note || `Order marked Out for Delivery via ${courierName}${trackingId ? ` (Tracking: ${trackingId})` : ''}.`;
        break;
      }

      case 'deliver': {
        const deliveryDate = body.deliveryDate || new Date().toISOString();
        const createdMs = new Date(existing.createdAt).getTime();
        const deliveryMs = new Date(deliveryDate).getTime();
        const turnaroundDays = Math.max(1, Math.round((deliveryMs - createdMs) / (1000 * 60 * 60 * 24)));

        updates = {
          status: 'completed',
          finalOutcome: 'completed',
          deliveryDate,
          totalTurnaroundDays: turnaroundDays,
        };
        note = note || `Delivery confirmed! Order successfully completed in ${turnaroundDays} days.`;
        break;
      }

      case 'fail': {
        const failureReason = (body.failureReason || '').trim();
        if (!failureReason) {
          return NextResponse.json({ error: 'A failure reason is required' }, { status: 400 });
        }
        const failureDate = body.failureDate || new Date().toISOString();

        updates = {
          status: 'failed',
          finalOutcome: 'failed',
          failureReason,
          failureDate,
          refundStatus: body.refundStatus || (existing.paymentStatus === 'verified' ? 'requested' : 'none'),
          refundAmount: body.refundAmount || existing.paymentAmount || 0,
        };
        note = note || `Order marked as failed: ${failureReason}`;
        break;
      }

      case 'refund': {
        const refundStatus = body.refundStatus;
        const refundAmount = Number(body.refundAmount) || existing.paymentAmount || 0;
        const refundNotes = body.refundNotes || '';

        updates = {
          refundStatus,
          refundAmount,
          refundNotes,
        };
        note = note || `Refund status updated to ${refundStatus} (₹${refundAmount.toLocaleString('en-IN')}). Notes: ${refundNotes}`;
        break;
      }

      default: {
        return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
      }
    }

    const updated = updateCustomPortraitOrder(existing.orderId, updates, ownerEmail, note);
    try {
      await sendOwnerEventNotification({
        eventType: 'Custom Order Status Updated',
        title: `Custom Order ${existing.orderId} -> ${action.replace(/_/g, ' ').toUpperCase()}`,
        referenceId: existing.orderId,
        customerName: existing.customerName,
        customerEmail: existing.customerEmail,
        customerPhone: existing.customerPhone,
        details: `Action: ${action}\nUpdated Status: ${updated?.status || action}\nNotes: ${note}`,
        linkPath: '/admin/artists',
      });
    } catch {}
    return NextResponse.json({ success: true, order: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update order' }, { status: 500 });
  }
}
