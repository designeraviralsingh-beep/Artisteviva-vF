import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getOrderIssueById, resolveOrderIssue } from '@/lib/db';
import { sendOwnerEventNotification } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getOwnerSession();
    if (!session.isAuthenticated) {
      return NextResponse.json({ error: 'Unauthorized. Owner session required.' }, { status: 401 });
    }

    const { id } = await params;
    const existing = getOrderIssueById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Issue report not found' }, { status: 404 });
    }

    const body = await req.json();
    const actionsTaken = (body.actionsTaken || '').trim();
    const resolutionNotes = (body.resolutionNotes || '').trim();

    if (!resolutionNotes) {
      return NextResponse.json({ error: 'Resolution notes are required to resolve an issue' }, { status: 400 });
    }

    const ownerEmail = session.email || 'owner@artisteviva.com';
    const updated = resolveOrderIssue(existing.issueId, {
      actionsTaken: actionsTaken || 'Investigated by owner and resolved',
      resolutionNotes,
      resolvedBy: ownerEmail,
    });

    try {
      await sendOwnerEventNotification({
        eventType: 'Issue Resolved',
        title: `Issue ${existing.issueId} Resolved`,
        referenceId: existing.issueId,
        customerName: existing.customerName,
        customerEmail: existing.customerEmail,
        details: `Actions: ${actionsTaken || 'Resolved by owner'}\nNotes: ${resolutionNotes}`,
        linkPath: '/admin/artists',
      });
    } catch {}

    return NextResponse.json({ success: true, issue: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to resolve issue' }, { status: 500 });
  }
}
