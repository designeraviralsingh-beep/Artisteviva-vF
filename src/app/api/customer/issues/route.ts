import { NextResponse } from 'next/server';
import {
  createOrderIssue,
  getCustomPortraitOrderById,
  getShopOrderById,
  getInquiryById,
  getProjectRequestById,
} from '@/lib/db';
import { getCustomerSession, getOwnerSession } from '@/lib/auth';
import { sendOwnerEventNotification } from '@/lib/notifications';
import { applyRateLimit } from '@/lib/rateLimit';
import { safeErrorMessage, sanitizePlainText, sanitizeUrlArray } from '@/lib/security';

export const dynamic = 'force-dynamic';

const VALID_CATEGORIES = new Set([
  'Order Issue',
  'Refund Request',
  'Return Request',
  'Damaged Product',
  'Incorrect Product',
  'Delayed Delivery',
  'Payment Issue',
  'Cancellation Request',
  'Other',
]);

export async function POST(req: Request) {
  const rateLimited = applyRateLimit(req, {
    bucket: 'customer-issues',
    limit: 20,
    windowMs: 10 * 60 * 1000,
  });
  if (rateLimited) return rateLimited;

  try {
    const [customerSession, ownerSession] = await Promise.all([
      getCustomerSession(),
      getOwnerSession().catch(() => ({ isAuthenticated: false })),
    ]);

    if (!customerSession.isAuthenticated && !ownerSession.isAuthenticated) {
      return NextResponse.json(
        { error: 'Authentication required. Please sign in with your password to report an order issue.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const orderId = (body.orderId || '').trim();

    const CATEGORY_MAP: Record<string, string> = {
      delivery_delay: 'Delayed Delivery',
      delayed_delivery: 'Delayed Delivery',
      damaged: 'Damaged Product',
      damaged_product: 'Damaged Product',
      incorrect: 'Incorrect Product',
      incorrect_product: 'Incorrect Product',
      refund: 'Refund Request',
      return: 'Return Request',
      payment: 'Payment Issue',
      cancellation: 'Cancellation Request',
      order_issue: 'Order Issue',
    };

    let category = (body.category || CATEGORY_MAP[body.issueType?.toLowerCase()] || body.issueType || '').trim();
    if (!VALID_CATEGORIES.has(category)) {
      category = 'Other';
    }

    const description = sanitizePlainText(body.description || body.notes || body.message, 3000);
    const evidenceImages = sanitizeUrlArray(
      Array.isArray(body.evidenceImages) ? body.evidenceImages : body.photos,
      8
    );

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }
    if (!category || !VALID_CATEGORIES.has(category)) {
      return NextResponse.json({ error: 'Please select a valid issue category' }, { status: 400 });
    }
    if (!description || description.length < 10) {
      return NextResponse.json({ error: 'Please provide a detailed description (at least 10 characters)' }, { status: 400 });
    }

    // Determine order type and customer details from actual database record
    let orderType: 'custom_portrait' | 'shop' = 'custom_portrait';
    let customerName = body.customerName || '';
    let customerEmail = body.customerEmail || '';

    // Check if it's a shop order or custom portrait order by order_id or internal id
    const shopOrder = (orderId.startsWith('AV-SHOP') || orderId.startsWith('sho_')) 
      ? getShopOrderById(orderId) 
      : null;
    const customOrder = !shopOrder 
      ? getCustomPortraitOrderById(orderId) 
      : null;

    if (shopOrder) {
      orderType = 'shop';
      customerName = shopOrder.customerName;
      customerEmail = shopOrder.customerEmail;
    } else if (customOrder) {
      orderType = 'custom_portrait';
      customerName = customOrder.customerName;
      customerEmail = customOrder.customerEmail;
    } else {
      // Fallback: check shopOrder, projectRequest, or similar piece inquiry before giving up
      const fallbackShop = getShopOrderById(orderId);
      const fallbackProject = !fallbackShop ? getProjectRequestById(orderId) : null;
      const fallbackInquiry = !fallbackShop && !fallbackProject ? getInquiryById(orderId) : null;
      if (fallbackShop) {
        orderType = 'shop';
        customerName = fallbackShop.customerName;
        customerEmail = fallbackShop.customerEmail;
      } else if (fallbackProject) {
        orderType = 'custom_portrait';
        customerName = fallbackProject.customerName;
        customerEmail = fallbackProject.customerEmail;
      } else if (fallbackInquiry) {
        orderType = 'custom_portrait';
        customerName = fallbackInquiry.name;
        customerEmail = fallbackInquiry.email;
      } else {
        return NextResponse.json({ error: `Order ${orderId} not found in records.` }, { status: 404 });
      }
    }

    if (
      customerSession.isAuthenticated &&
      customerSession.user &&
      !ownerSession.isAuthenticated &&
      customerEmail.trim().toLowerCase() !== customerSession.user.email.trim().toLowerCase()
    ) {
      return NextResponse.json(
        { error: 'Access denied. You can only report issues on orders belonging to your signed-in account.' },
        { status: 403 }
      );
    }

    // Create persistent issue record (AV-ISS-xxxxx)
    // NOTE: In accordance with core rules, reporting an issue does NOT automatically
    // change order status, cancel, or approve refunds.
    const issue = createOrderIssue({
      orderId,
      orderType,
      customerName,
      customerEmail,
      category,
      description,
      evidenceImages,
    });

    try {
      await sendOwnerEventNotification({
        eventType: 'New Customer Order Issue',
        title: `New Issue Reported (${issue.issueId}) on ${orderId}`,
        referenceId: issue.issueId,
        customerName,
        customerEmail,
        details: `Order: ${orderId} (${orderType})\nCategory: ${category}\nDescription: ${description}`,
        linkPath: '/admin/artists',
      });
    } catch {}

    return NextResponse.json({
      success: true,
      message: 'Issue report submitted successfully. Our curator team will review it and post resolution notes here.',
      issue,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: safeErrorMessage(err, 'Failed to submit issue report') },
      { status: 500 }
    );
  }
}
