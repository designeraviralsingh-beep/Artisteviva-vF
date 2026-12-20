import { NextResponse } from 'next/server';
import {
  createProjectRequest,
  getProjectRequestsByEmail,
  getAllProjectRequests,
} from '@/lib/db';
import { getCustomerSession, getOwnerSession } from '@/lib/auth';
import { applyRateLimit } from '@/lib/rateLimit';
import {
  safeErrorMessage,
  sanitizeEmail,
  sanitizePhone,
  sanitizePlainText,
  sanitizeUrlArray,
} from '@/lib/security';
import { sendCustomerOrderBillEmail, sendOwnerEventNotification } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const [customerSession, ownerSession] = await Promise.all([
      getCustomerSession(),
      getOwnerSession().catch(() => ({ isAuthenticated: false })),
    ]);

    if (!customerSession.isAuthenticated && !ownerSession.isAuthenticated) {
      return NextResponse.json(
        { error: 'Authentication required. Please sign in to view project requests.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const emailParam = (searchParams.get('email') || '').trim().toLowerCase();

    if (customerSession.isAuthenticated && customerSession.user && !ownerSession.isAuthenticated) {
      const signedInEmail = customerSession.user.email.trim().toLowerCase();
      if (emailParam && emailParam !== signedInEmail) {
        return NextResponse.json(
          { error: 'Access denied. You can only view your own project requests.' },
          { status: 403 }
        );
      }
      const projectRequests = getProjectRequestsByEmail(signedInEmail);
      return NextResponse.json({ success: true, projectRequests });
    }

    if (emailParam) {
      const projectRequests = getProjectRequestsByEmail(emailParam);
      return NextResponse.json({ success: true, projectRequests });
    }

    const projectRequests = getAllProjectRequests();
    return NextResponse.json({ success: true, projectRequests });
  } catch (error: any) {
    console.error('Error fetching project requests:', error);
    return NextResponse.json(
      { error: safeErrorMessage(error, 'Failed to fetch project requests') },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const rateLimited = applyRateLimit(request, {
    bucket: 'project-requests-post',
    limit: 20,
    windowMs: 10 * 60 * 1000,
  });
  if (rateLimited) return rateLimited;

  try {
    const body = await request.json();

    const customerName = sanitizePlainText(body.customerName || body.name, 100);
    const customerEmail = sanitizeEmail(body.customerEmail || body.email);
    const customerPhone = sanitizePhone(body.customerPhone || body.phone);
    const artworkType = sanitizePlainText(
      body.artworkType || body.mediumPreference || body.projectTitle,
      120
    );
    const artworkTypeOther = sanitizePlainText(body.artworkTypeOther, 120);
    const description = sanitizePlainText(body.description || body.notes, 4000);
    const preferredSize = sanitizePlainText(
      body.preferredSize || body.size || 'A2 (420 × 594 mm)',
      80
    );
    const artworkSurface = sanitizePlainText(
      body.artworkSurface || body.surface || 'Canvas / Archival Sheet',
      80
    );
    const artworkSurfaceOther = sanitizePlainText(body.artworkSurfaceOther, 120);
    const referenceImages = sanitizeUrlArray(
      Array.isArray(body.referenceImages) ? body.referenceImages : body.photos,
      10
    );
    const requiredCompletionDate = sanitizePlainText(
      body.requiredCompletionDate ||
        body.requiredDate ||
        new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      40
    );
    const additionalInstructions = sanitizePlainText(body.additionalInstructions, 1500);
    const disclaimerAccepted =
      body.disclaimerAccepted !== undefined ? Boolean(body.disclaimerAccepted) : true;
    const budgetMin = body.budgetMin || body.budgetFrom || 5000;
    const budgetMax = body.budgetMax || body.budgetTo || budgetMin;

    if (!customerName || customerName.length < 2) {
      return NextResponse.json({ error: 'Full Name is required.' }, { status: 400 });
    }
    if (!customerEmail) {
      return NextResponse.json({ error: 'A valid Email Address is required.' }, { status: 400 });
    }
    if (!customerPhone) {
      return NextResponse.json({ error: 'Phone Number (WhatsApp) is required.' }, { status: 400 });
    }
    if (!artworkType) {
      return NextResponse.json({ error: 'Type of Artwork is required.' }, { status: 400 });
    }
    if (!description) {
      return NextResponse.json(
        { error: 'Artwork Description / Requirements are required.' },
        { status: 400 }
      );
    }
    if (!preferredSize) {
      return NextResponse.json(
        { error: 'Preferred Artwork Size is required (Minimum A2).' },
        { status: 400 }
      );
    }
    if (!artworkSurface) {
      return NextResponse.json({ error: 'Artwork Surface is required.' }, { status: 400 });
    }
    if (!requiredCompletionDate) {
      return NextResponse.json(
        { error: 'Required Completion Date is required.' },
        { status: 400 }
      );
    }
    if (!disclaimerAccepted) {
      return NextResponse.json(
        { error: 'Please accept the confirmation checkbox to submit your request.' },
        { status: 400 }
      );
    }

    const minB = Number(budgetMin) || 0;
    const maxB = Number(budgetMax) || minB;

    if (minB < 5000) {
      return NextResponse.json(
        { error: 'Minimum project budget must be at least ₹5,000.' },
        { status: 400 }
      );
    }
    if (maxB < minB) {
      return NextResponse.json(
        { error: 'Maximum budget must be greater than or equal to minimum budget.' },
        { status: 400 }
      );
    }

    const newRequest = createProjectRequest({
      customerName,
      customerEmail,
      customerPhone,
      artworkType,
      artworkTypeOther,
      description,
      preferredSize,
      artworkSurface,
      artworkSurfaceOther,
      referenceImages,
      budgetMin: minB,
      budgetMax: maxB,
      requiredCompletionDate,
      additionalInstructions,
      disclaimerAccepted,
    });

    try {
      await Promise.allSettled([
        sendOwnerEventNotification({
          eventType: 'New Custom Project Request',
          title: `New Project Request (${newRequest.requestId}): ${artworkType}`,
          referenceId: newRequest.requestId,
          customerName,
          customerEmail,
          customerPhone,
          details: `Artwork Type: ${artworkType}\nBudget: ₹${minB.toLocaleString('en-IN')} - ₹${maxB.toLocaleString('en-IN')}\nSize: ${preferredSize}\nSurface: ${artworkSurface}\nTarget Completion: ${requiredCompletionDate}\n\nRequirements:\n${description}`,
          linkPath: '/admin/artists',
        }),
        sendCustomerOrderBillEmail({
          orderType: 'project_request',
          orderIds: [newRequest.requestId],
          customerName,
          customerEmail,
          customerPhone,
          items: [
            {
              title: `${artworkType} (Curator Matching Request)`,
              subtitle: `Size: ${preferredSize} • Surface: ${artworkSurface} • Budget: ₹${minB.toLocaleString('en-IN')} - ₹${maxB.toLocaleString('en-IN')}`,
              quantity: 1,
              unitPrice: maxB,
              lineTotal: maxB,
            },
          ],
          totalAmount: maxB,
          paymentStatus: 'pending_quote',
          notes: `Target Completion: ${requiredCompletionDate}\n${description}`,
        }),
      ]);
    } catch {}

    return NextResponse.json(
      {
        success: true,
        message: 'Project request submitted successfully! Our curators will review and match an artist shortly.',
        projectRequest: newRequest,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error submitting project request:', error);
    return NextResponse.json(
      { error: safeErrorMessage(error, 'Failed to submit project request') },
      { status: 500 }
    );
  }
}
