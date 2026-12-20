import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getInquiryById, updateInquiryStatus, deleteInquiry } from '@/lib/db';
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
  const inquiry = getInquiryById(id);
  if (!inquiry) {
    return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, inquiry });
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
    const { status } = body;

    if (!['new', 'in_progress', 'resolved'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be "new", "in_progress", or "resolved".' },
        { status: 400 }
      );
    }

    const updated = updateInquiryStatus(id, status);
    if (!updated) {
      return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
    }

    try {
      await sendOwnerEventNotification({
        eventType: 'Support Ticket Updated',
        title: `Ticket #${id} -> ${status.toUpperCase()}`,
        referenceId: `#${id}`,
        customerName: updated.name,
        customerEmail: updated.email,
        details: `Ticket #${id} (${updated.inquiryType}) status changed to ${status}.`,
        linkPath: '/admin/artists',
      });
    } catch {}

    return NextResponse.json({
      success: true,
      message: `Inquiry status updated to ${status}.`,
      inquiry: updated,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to update inquiry status' },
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
    return NextResponse.json({ error: 'Inquiry not found' }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    message: 'Inquiry deleted successfully.',
  });
}
