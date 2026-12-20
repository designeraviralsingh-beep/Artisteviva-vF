import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getShopOrderById, updateShopOrder } from '@/lib/db';
import { sendOwnerEventNotification } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getOwnerSession();
    if (!session.isAuthenticated) {
      return NextResponse.json({ error: 'Unauthorized. Owner session required.' }, { status: 401 });
    }

    const { id } = await params;
    const order = getShopOrderById(id);
    if (!order) {
      return NextResponse.json({ error: 'Shop order not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, order });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch shop order' }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getOwnerSession();
    if (!session.isAuthenticated) {
      return NextResponse.json({ error: 'Unauthorized. Owner session required.' }, { status: 401 });
    }

    const { id } = await params;
    const existing = getShopOrderById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Shop order not found' }, { status: 404 });
    }

    const body = await req.json();
    const { action } = body;
    const ownerEmail = session.email || 'owner@artisteviva.com';

    let updates: any = {};
    let note = body.notes || '';

    switch (action) {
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
        note = note || `Shop order marked Out for Delivery via ${courierName}${trackingId ? ` (Tracking: ${trackingId})` : ''}.`;
        break;
      }

      case 'deliver': {
        const deliveryDate = body.deliveryDate || new Date().toISOString();
        const createdMs = new Date(existing.createdAt).getTime();
        const deliveryMs = new Date(deliveryDate).getTime();
        const durationDays = Math.max(1, Math.round((deliveryMs - createdMs) / (1000 * 60 * 60 * 24)));

        updates = {
          status: 'completed',
          deliveryDate,
          deliveryDurationDays: durationDays,
        };
        note = note || `Shop order confirmed delivered in ${durationDays} days.`;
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
          failureReason,
          failureDate,
          refundStatus: body.refundStatus || (existing.paymentStatus === 'paid' ? 'requested' : 'none'),
          refundAmount: body.refundAmount || existing.totalAmount || 0,
        };
        note = note || `Shop order failed: ${failureReason}`;
        break;
      }

      case 'update_completion_time': {
        const estimatedDeliveryTime = String(body.estimatedDeliveryTime || '').trim();
        updates = {
          estimatedDeliveryTime: estimatedDeliveryTime || undefined,
        };
        note = note || `Estimated completion / delivery time updated to: ${estimatedDeliveryTime || 'N/A'}`;
        break;
      }

      case 'refund': {
        const refundStatus = body.refundStatus;
        const refundAmount = Number(body.refundAmount) || existing.totalAmount;
        const refundNotes = body.refundNotes || '';

        updates = {
          refundStatus,
          refundAmount,
          refundNotes,
        };
        note = note || `Refund updated to ${refundStatus} (₹${refundAmount.toLocaleString('en-IN')}). Notes: ${refundNotes}`;
        break;
      }

      default: {
        return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
      }
    }

    const updated = updateShopOrder(existing.orderId, updates, ownerEmail, note);
    try {
      await sendOwnerEventNotification({
        eventType: 'Shop Order Status Updated',
        title: `Shop Order ${existing.orderId} -> ${action.toUpperCase()}`,
        referenceId: existing.orderId,
        customerName: existing.customerName,
        customerEmail: existing.customerEmail,
        customerPhone: existing.customerPhone,
        details: `Product: ${existing.productName}\nAction: ${action}\nNotes: ${note}`,
        linkPath: '/admin/artists',
      });
    } catch {}
    return NextResponse.json({ success: true, order: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update shop order' }, { status: 500 });
  }
}
