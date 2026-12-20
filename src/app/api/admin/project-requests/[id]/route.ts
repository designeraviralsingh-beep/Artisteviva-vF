import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import {
  getProjectRequestById,
  acceptProjectRequest,
  saveProjectRequestProposals,
  rejectProjectRequest,
  markProjectRequestOutForDelivery,
  markProjectRequestCompleted,
  updateProjectRequestProposal,
  updateProjectRequestShipping,
  verifyProjectRequestPayment,
  updateProjectRequestProgress
} from '@/lib/db';
import { sendOwnerEventNotification } from '@/lib/notifications';
import { safeErrorMessage } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner session required.' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { action } = body;

    const existing = getProjectRequestById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Project request not found' }, { status: 404 });
    }

    if (action === 'accept' || action === 'submit_proposals') {
      const proposalsList = Array.isArray(body.proposals) && body.proposals.length > 0
        ? body.proposals
        : [{
            artistName: body.artistName,
            artistProfileLink: body.artistProfileLink,
            artistPortfolioLink: body.artistPortfolioLink,
            quotedPrice: body.quotedPrice,
            artworkFinalSize: body.artworkFinalSize,
            estimatedDeliveryTime: body.estimatedDeliveryTime,
            notes: body.notes,
          }];

      for (let i = 0; i < proposalsList.length; i++) {
        const p = proposalsList[i];
        if (!p.artistName || !p.artistName.trim()) {
          return NextResponse.json({ error: `Artist Name is required for Proposal #${i + 1}.` }, { status: 400 });
        }
        if (p.quotedPrice == null || Number(p.quotedPrice) <= 0) {
          return NextResponse.json({ error: `Valid Quoted Price (₹) is required for Proposal #${i + 1}.` }, { status: 400 });
        }
      }

      const updated = saveProjectRequestProposals(id, proposalsList);

      return NextResponse.json({
        success: true,
        message: `Artist proposals saved! Request ${existing.requestId} is now In Review by Customer.`,
        projectRequest: updated,
      });
    }

    if (action === 'verify_payment') {
      const { notes, estimatedDeliveryTime } = body;
      let updated = verifyProjectRequestPayment(id, notes);
      if (estimatedDeliveryTime && String(estimatedDeliveryTime).trim()) {
        updated = updateProjectRequestProposal(id, { estimatedDeliveryTime: String(estimatedDeliveryTime).trim() });
      }
      try {
        await sendOwnerEventNotification({
          eventType: 'Project Payment Verified',
          title: `Project Request ${existing.requestId} Payment Verified -> In Progress`,
          referenceId: existing.requestId,
          customerName: existing.customerName,
          customerEmail: existing.customerEmail,
          customerPhone: existing.customerPhone,
          details: notes || 'Owner verified escrow payment and moved request to In Progress.',
          linkPath: '/admin/artists',
        });
      } catch {}
      return NextResponse.json({
        success: true,
        message: `Payment verified for request ${existing.requestId}! Order is now in progress.`,
        projectRequest: updated,
      });
    }

    if (action === 'update_progress') {
      const { stage, progress, progressPreviewImage, estimatedDeliveryTime, notes, actor } = body;
      const updated = updateProjectRequestProgress(id, {
        stage: stage || progress,
        progressPreviewImage,
        estimatedDeliveryTime,
        notes,
        actor,
      });
      try {
        await sendOwnerEventNotification({
          eventType: 'Project Milestone Updated',
          title: `Project ${existing.requestId} Progress -> ${(stage || progress || 'in_progress').replace(/_/g, ' ')}`,
          referenceId: existing.requestId,
          customerName: existing.customerName,
          customerEmail: existing.customerEmail,
          details: notes || 'Artwork progress snapshot updated.',
          linkPath: '/admin/artists',
        });
      } catch {}
      return NextResponse.json({
        success: true,
        message: `Artwork progress updated for request ${existing.requestId}.`,
        projectRequest: updated,
      });
    }

    if (action === 'reject') {
      const { rejectionReason } = body;
      if (!rejectionReason || !rejectionReason.trim()) {
        return NextResponse.json({ error: 'Rejection reason is required.' }, { status: 400 });
      }

      const updated = rejectProjectRequest(id, rejectionReason.trim());
      return NextResponse.json({
        success: true,
        message: `Request ${existing.requestId} marked as rejected.`,
        projectRequest: updated,
      });
    }

    if (action === 'out_for_delivery') {
      const { shippingPartner, trackingId, trackingUrl } = body;
      if (!shippingPartner || !shippingPartner.trim()) {
        return NextResponse.json({ error: 'Shipping Partner name is required.' }, { status: 400 });
      }
      if (!trackingId || !trackingId.trim()) {
        return NextResponse.json({ error: 'Tracking ID is required.' }, { status: 400 });
      }

      const updated = markProjectRequestOutForDelivery(id, {
        shippingPartner,
        trackingId,
        trackingUrl,
      });
      try {
        await sendOwnerEventNotification({
          eventType: 'Project Dispatched',
          title: `Project ${existing.requestId} Out for Delivery`,
          referenceId: existing.requestId,
          customerName: existing.customerName,
          customerEmail: existing.customerEmail,
          details: `Courier: ${shippingPartner}\nTracking ID: ${trackingId}`,
          linkPath: '/admin/artists',
        });
      } catch {}

      return NextResponse.json({
        success: true,
        message: `Request ${existing.requestId} marked as Out for Delivery.`,
        projectRequest: updated,
      });
    }

    if (action === 'complete') {
      const updated = markProjectRequestCompleted(id);
      try {
        await sendOwnerEventNotification({
          eventType: 'Project Completed',
          title: `Project ${existing.requestId} Completed`,
          referenceId: existing.requestId,
          customerName: existing.customerName,
          customerEmail: existing.customerEmail,
          details: `Project commission ${existing.requestId} marked completed.`,
          linkPath: '/admin/artists',
        });
      } catch {}
      return NextResponse.json({
        success: true,
        message: `Request ${existing.requestId} marked as Delivered / Completed.`,
        projectRequest: updated,
      });
    }

    if (action === 'update_tracking') {
      const { shippingPartner, trackingId, trackingUrl } = body;
      if (!shippingPartner || !shippingPartner.trim()) {
        return NextResponse.json({ error: 'Shipping Partner name is required.' }, { status: 400 });
      }
      if (!trackingId || !trackingId.trim()) {
        return NextResponse.json({ error: 'Tracking ID is required.' }, { status: 400 });
      }

      const updated = updateProjectRequestShipping(id, {
        shippingPartner,
        trackingId,
        trackingUrl,
      });

      return NextResponse.json({
        success: true,
        message: `Tracking info updated for ${existing.requestId}.`,
        projectRequest: updated,
      });
    }

    if (action === 'update_completion_time') {
      const estimatedDeliveryTime = String(body.estimatedDeliveryTime || '').trim();
      const updated = updateProjectRequestProposal(id, { estimatedDeliveryTime });
      return NextResponse.json({
        success: true,
        message: `Estimated artwork completion time updated for ${existing.requestId}.`,
        projectRequest: updated,
      });
    }

    if (action === 'update_proposal') {
      const {
        artistName,
        artistProfileLink,
        artistPortfolioLink,
        quotedPrice,
        artworkFinalSize,
        estimatedDeliveryTime,
        paymentMethod,
      } = body;

      const updated = updateProjectRequestProposal(id, {
        artistName,
        artistProfileLink,
        artistPortfolioLink,
        quotedPrice,
        artworkFinalSize,
        estimatedDeliveryTime,
        paymentMethod,
      });

      return NextResponse.json({
        success: true,
        message: `Proposal updated for ${existing.requestId}.`,
        projectRequest: updated,
      });
    }

    return NextResponse.json({ error: `Unknown action "${action}"` }, { status: 400 });
  } catch (error: any) {
    console.error('Error updating project request:', error);
    return NextResponse.json(
      { error: safeErrorMessage(error, 'Failed to update project request') },
      { status: 500 }
    );
  }
}
