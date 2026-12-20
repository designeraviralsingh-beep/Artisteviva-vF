import { NextResponse } from 'next/server';
import {
  getProjectRequestById,
  acceptProjectRequestProposal,
} from '@/lib/db';
import { getCustomerSession, getOwnerSession } from '@/lib/auth';
import { safeErrorMessage } from '@/lib/security';
import { sendOwnerEventNotification } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

async function authorizeProjectAccess(customerEmail: string) {
  const [customerSession, ownerSession] = await Promise.all([
    getCustomerSession(),
    getOwnerSession().catch(() => ({ isAuthenticated: false })),
  ]);

  if (!customerSession.isAuthenticated && !ownerSession.isAuthenticated) {
    return NextResponse.json(
      { error: 'Authentication required. Please sign in to access this project request.' },
      { status: 401 }
    );
  }

  if (
    customerSession.isAuthenticated &&
    customerSession.user &&
    !ownerSession.isAuthenticated &&
    customerSession.user.email.trim().toLowerCase() !== customerEmail.trim().toLowerCase()
  ) {
    return NextResponse.json(
      { error: 'Access denied. This project request belongs to another account.' },
      { status: 403 }
    );
  }

  return null;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const projectRequest = getProjectRequestById(id);

    if (!projectRequest) {
      return NextResponse.json({ error: 'Project request not found' }, { status: 404 });
    }

    const authError = await authorizeProjectAccess(projectRequest.customerEmail);
    if (authError) return authError;

    return NextResponse.json({ success: true, projectRequest });
  } catch (error: any) {
    console.error('Error fetching project request:', error);
    return NextResponse.json(
      { error: safeErrorMessage(error, 'Failed to fetch project request') },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const existing = getProjectRequestById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Project request not found' }, { status: 404 });
    }

    const authError = await authorizeProjectAccess(existing.customerEmail);
    if (authError) return authError;

    const body = await request.json();
    const { action } = body;

    if (action === 'accept_proposal') {
      const { proposalId } = body;
      if (!proposalId) {
        return NextResponse.json({ error: 'Proposal ID is required.' }, { status: 400 });
      }

      const updated = acceptProjectRequestProposal(id, String(proposalId));
      try {
        await sendOwnerEventNotification({
          eventType: 'Proposal Accepted by Customer',
          title: `Customer Accepted Artist Proposal on ${existing.requestId}`,
          referenceId: existing.requestId,
          customerName: existing.customerName,
          customerEmail: existing.customerEmail,
          customerPhone: existing.customerPhone,
          details: `Customer selected artist ${updated.artistName || 'Studio Master'} at ₹${Number(updated.quotedPrice || 0).toLocaleString('en-IN')}. Awaiting Razorpay payment.`,
          linkPath: '/admin/artists',
        });
      } catch {}
      return NextResponse.json({
        success: true,
        message: 'Artist proposal accepted! Please proceed to complete escrow payment.',
        projectRequest: updated,
      });
    }

    if (action === 'pay') {
      return NextResponse.json(
        { error: 'Manual payment submission is disabled. Please complete payment via Razorpay.' },
        { status: 400 }
      );
    }

    return NextResponse.json({ error: 'Unknown action requested.' }, { status: 400 });
  } catch (error: any) {
    console.error('Error updating project request:', error);
    return NextResponse.json(
      { error: safeErrorMessage(error, 'Failed to update project request') },
      { status: 500 }
    );
  }
}
