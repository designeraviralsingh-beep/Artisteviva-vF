import { NextResponse } from 'next/server';
import { createInquiry, getContactSettings, updateInquiryNotification } from '@/lib/db';
import { sendCustomerOrderBillEmail, sendInquiryNotifications } from '@/lib/notifications';
import { applyRateLimit } from '@/lib/rateLimit';
import {
  safeErrorMessage,
  sanitizePhone,
  sanitizePlainText,
  sanitizeSafeUrl,
  sanitizeUrlArray,
} from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const rateLimited = applyRateLimit(req, {
    bucket: 'inquiries-post',
    limit: 25,
    windowMs: 10 * 60 * 1000,
  });
  if (rateLimited) return rateLimited;

  try {
    const body = await req.json();

    // 1. Spam Protection: Honeypot check
    // If the hidden 'website_hp' field was filled out, it's a bot.
    if (body.website_hp) {
      return NextResponse.json({
        success: true,
        message: 'Inquiry submitted successfully.',
      });
    }

    const name = (body.name || body.customerName || '').trim();
    const email = (body.email || body.customerEmail || '').trim();
    const phone = (body.phone || body.customerPhone || '').trim();
    const inquiryType = (body.inquiryType || body.artStyle || 'portrait').trim();
    const message = (body.message || body.notes || body.description || '').trim();
    const sourcePage = body.sourcePage;
    const metadata = body.metadata || (body.photos ? { photos: body.photos } : undefined);

    // 2. Validate Name
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return NextResponse.json(
        { error: 'Please enter a valid full name (minimum 2 characters).' },
        { status: 400 }
      );
    }
    if (name.trim().length > 100) {
      return NextResponse.json(
        { error: 'Name must not exceed 100 characters.' },
        { status: 400 }
      );
    }

    // 3. Validate Email
    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        { error: 'Email address is required.' },
        { status: 400 }
      );
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    // 4. Validate Message
    if (!message || typeof message !== 'string' || message.trim().length < 3) {
      return NextResponse.json(
        { error: 'Please enter a detailed inquiry message.' },
        { status: 400 }
      );
    }
    if (message.trim().length > 4000) {
      return NextResponse.json(
        { error: 'Message must not exceed 4,000 characters.' },
        { status: 400 }
      );
    }

    // 5. Sanitize Strings & Metadata (strip dangerous HTML script tags & unsafe URLs)
    const sanitizedName = sanitizePlainText(name, 100);
    const sanitizedMessage = sanitizePlainText(message, 4000);
    const sanitizedPhone = sanitizePhone(phone);
    const sanitizedType = sanitizePlainText(inquiryType, 100) || 'general';
    const sanitizedSourcePage = sanitizeSafeUrl(sourcePage, { allowRelative: true }) || '/contact';

    let sanitizedMetadata: Record<string, any> | null = null;
    if (metadata && typeof metadata === 'object' && !Array.isArray(metadata)) {
      sanitizedMetadata = {};
      for (const [k, v] of Object.entries(metadata)) {
        const cleanKey = sanitizePlainText(k, 60);
        if (!cleanKey) continue;
        if (Array.isArray(v)) {
          if (cleanKey.toLowerCase().includes('image') || cleanKey.toLowerCase().includes('photo') || cleanKey.toLowerCase().includes('attach')) {
            sanitizedMetadata[cleanKey] = sanitizeUrlArray(v, 10);
          } else {
            sanitizedMetadata[cleanKey] = v.slice(0, 20).map((item) => sanitizePlainText(item, 300));
          }
        } else if (typeof v === 'string') {
          if (cleanKey.toLowerCase().includes('image') || cleanKey.toLowerCase().includes('photo') || cleanKey.toLowerCase().includes('url')) {
            const safeU = sanitizeSafeUrl(v, { allowRelative: true, allowDataImage: true });
            if (safeU) sanitizedMetadata[cleanKey] = safeU;
          } else {
            sanitizedMetadata[cleanKey] = sanitizePlainText(v, 500);
          }
        } else if (typeof v === 'number' || typeof v === 'boolean') {
          sanitizedMetadata[cleanKey] = v;
        }
      }
    }

    // 6. Create persistent inquiry in database
    const inquiry = createInquiry({
      name: sanitizedName,
      email: email.trim().toLowerCase(),
      phone: sanitizedPhone,
      inquiryType: sanitizedType,
      message: sanitizedMessage,
      sourcePage: sanitizedSourcePage,
      metadata: sanitizedMetadata,
      status: 'new',
      notificationStatus: 'pending',
    });

    // If this inquiry is a custom commission / portrait quote, also register in custom_portrait_orders
    let createdOrderId: string | null = null;
    const isCommission = inquiry.inquiryType.toLowerCase().includes('commission') ||
      (sourcePage && (sourcePage.includes('Commission') || sourcePage.includes('quote') || sourcePage.includes('portrait')));

    if (isCommission) {
      try {
        const { createCustomPortraitOrder } = await import('@/lib/db');
        const customOrder = createCustomPortraitOrder({
          customerName: sanitizedName,
          customerEmail: email.trim().toLowerCase(),
          customerPhone: sanitizedPhone,
          artistName: metadata?.artist || 'Curator Matched Artist',
          artistSlug: metadata?.artistSlug || undefined,
          title: metadata?.title || `${sanitizedName}'s Custom Commission`,
          medium: metadata?.medium || 'Custom Fine Art Medium',
          size: metadata?.size || 'Standard Studio Size',
          subjects: Number(metadata?.heads || metadata?.subjects || 1),
          orientation: metadata?.orientation || undefined,
          frame: metadata?.frame || undefined,
          description: sanitizedMessage,
          referenceImages: Array.isArray(metadata?.referenceImages) && metadata.referenceImages.length > 0
            ? metadata.referenceImages
            : [
                metadata?.photoToRecreate,
                metadata?.inspirationImage,
                metadata?.photoPreview,
                ...(Array.isArray(metadata?.attachments) ? metadata.attachments : []),
              ].filter((img: any) => typeof img === 'string' && img.trim().length > 0),
          quotedPrice: Number(metadata?.estimatedTotal || metadata?.estimatedPrice || metadata?.estimate || 0),
        });
        createdOrderId = customOrder.orderId;
      } catch (cErr) {
        console.error('Failed to auto-register custom portrait order:', cErr);
      }
    }

    // 7. Dispatch notifications if configured
    const contactSettings = getContactSettings();
    const inquiryTasks: Promise<any>[] = [
      sendInquiryNotifications(inquiry, contactSettings)
        .then((notifResult) => {
          const overallStatus = notifResult.email.status;
          const errorMsg = notifResult.email.error;
          updateInquiryNotification(inquiry.id, overallStatus, errorMsg);
        })
        .catch((err) => {
          updateInquiryNotification(inquiry.id, 'failed', err.message);
        }),
    ];

    if (createdOrderId || inquiry.inquiryType === 'similar_piece') {
      const estAmount = Number(
        metadata?.estimatedTotal || metadata?.estimatedPrice || metadata?.estimate || metadata?.productPrice || 0
      );
      const isSimilar = inquiry.inquiryType === 'similar_piece';
      inquiryTasks.push(
        sendCustomerOrderBillEmail({
          orderType: isSimilar ? 'similar_piece' : 'custom_portrait',
          orderIds: [createdOrderId || inquiry.id],
          customerName: sanitizedName,
          customerEmail: email.trim().toLowerCase(),
          customerPhone: sanitizedPhone,
          items: [
            {
              title: isSimilar
                ? String(metadata?.productTitle || 'Made-to-Order Artwork Request')
                : String(metadata?.title || `${sanitizedName}'s Custom Commission`),
              subtitle: [metadata?.medium, metadata?.size, metadata?.orientation, metadata?.frame]
                .filter(Boolean)
                .join(' • '),
              artistName: metadata?.artist || metadata?.artistName || 'Curator Matched Artist',
              quantity: 1,
              unitPrice: estAmount,
              lineTotal: estAmount,
            },
          ],
          totalAmount: estAmount,
          paymentStatus: 'pending_quote',
          notes: sanitizedMessage,
        }).catch(() => {})
      );
    }

    await Promise.allSettled(inquiryTasks);

    return NextResponse.json(
      {
        success: true,
        id: inquiry.id,
        orderId: createdOrderId,
        status: inquiry.status,
        message: createdOrderId
          ? `Thank you! Your commission request #${createdOrderId} has been received. Our team will review your quote shortly.`
          : 'Thank you! Your inquiry has been received. Our team will contact you shortly.',
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: safeErrorMessage(err, 'Failed to submit inquiry. Please try again.') },
      { status: 500 }
    );
  }
}
