import { NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  updateCustomPortraitOrder,
  getCustomPortraitOrderById,
  payProjectRequest,
  getProjectRequestById,
  updateShopOrder,
  getShopOrderById,
  getInquiryById,
  updateSimilarPieceWorkflow,
  getPaymentSettings,
} from '@/lib/db';
import { type OrderBillItem, sendCustomerOrderBillEmail, sendOwnerEventNotification } from '@/lib/notifications';
import { applyRateLimit } from '@/lib/rateLimit';
import { safeErrorMessage, sanitizePlainText } from '@/lib/security';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

async function fetchRazorpayPaymentDetails(params: {
  paymentId: string;
  keyId: string;
  keySecret: string;
  isSandboxKey: boolean;
  fallbackAmount: number;
  fallbackMethod?: string;
  razorpayOrderId?: string;
  customerEmail?: string;
  customerPhone?: string;
}) {
  const nowIso = new Date().toISOString();

  if (params.isSandboxKey) {
    return {
      id: params.paymentId,
      orderId: params.razorpayOrderId || null,
      amount: params.fallbackAmount,
      currency: 'INR',
      method: params.fallbackMethod || 'Razorpay Sandbox Checkout',
      status: 'captured',
      capturedAt: nowIso,
      email: params.customerEmail || '',
      contact: params.customerPhone || '',
      source: 'sandbox',
    };
  }

  try {
    const authHeader = 'Basic ' + Buffer.from(`${params.keyId}:${params.keySecret}`).toString('base64');
    const res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(params.paymentId)}`, {
      method: 'GET',
      headers: { Authorization: authHeader },
      cache: 'no-store',
    });

    if (res.ok) {
      const rzp = await res.json();
      const methodName = rzp.method ? String(rzp.method).toUpperCase() : (params.fallbackMethod || 'Razorpay');
      const methodExtra = rzp.vpa
        ? `UPI (${rzp.vpa})`
        : rzp.bank
        ? `NetBanking (${rzp.bank})`
        : rzp.wallet
        ? `Wallet (${rzp.wallet})`
        : rzp.card?.last4
        ? `${rzp.card?.network || 'Card'} •••• ${rzp.card.last4}`
        : methodName;

      return {
        id: rzp.id || params.paymentId,
        orderId: rzp.order_id || params.razorpayOrderId || null,
        amount: rzp.amount != null ? Number(rzp.amount) / 100 : params.fallbackAmount,
        currency: rzp.currency || 'INR',
        method: methodExtra,
        rawMethod: rzp.method || null,
        vpa: rzp.vpa || null,
        bank: rzp.bank || null,
        wallet: rzp.wallet || null,
        cardLast4: rzp.card?.last4 || null,
        cardNetwork: rzp.card?.network || null,
        status: rzp.status || 'captured',
        capturedAt: rzp.created_at ? new Date(Number(rzp.created_at) * 1000).toISOString() : nowIso,
        email: rzp.email || params.customerEmail || '',
        contact: rzp.contact || params.customerPhone || '',
        fee: rzp.fee != null ? Number(rzp.fee) / 100 : undefined,
        tax: rzp.tax != null ? Number(rzp.tax) / 100 : undefined,
        source: 'razorpay_api',
      };
    }
  } catch (err) {
    console.warn('Could not auto-retrieve Razorpay payment details:', err);
  }

  return {
    id: params.paymentId,
    orderId: params.razorpayOrderId || null,
    amount: params.fallbackAmount,
    currency: 'INR',
    method: params.fallbackMethod || 'Razorpay Checkout',
    status: 'authorized',
    capturedAt: nowIso,
    email: params.customerEmail || '',
    contact: params.customerPhone || '',
    source: 'signature_verified',
  };
}

export async function POST(req: Request) {
  const rateLimited = applyRateLimit(req, {
    bucket: 'razorpay-verify',
    limit: 30,
    windowMs: 10 * 60 * 1000,
  });
  if (rateLimited) return rateLimited;

  try {
    const paymentSettings = getPaymentSettings();
    const body = await req.json();
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      orderId,
      orderIds,
      orderType = 'custom_portrait',
      amount,
      customerName,
      customerEmail,
      customerPhone,
      paymentMethod,
      shippingDetails,
    } = body;

    if (!razorpay_payment_id) {
      return NextResponse.json({ error: 'Razorpay Payment ID is required.' }, { status: 400 });
    }

    const keyId =
      (paymentSettings.razorpayKeyId || '').trim() ||
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
      process.env.RAZORPAY_KEY_ID ||
      'rzp_test_ArtisteVivaKey2026';
    const keySecret =
      (paymentSettings.razorpayKeySecret || '').trim() ||
      process.env.RAZORPAY_KEY_SECRET ||
      'art_viva_razorpay_secret_dev_2026';
    const isSandboxKey =
      !keyId ||
      !keySecret ||
      keyId.startsWith('rzp_test_ArtisteViva') ||
      keyId.includes('your_razorpay') ||
      keySecret.startsWith('art_viva_razorpay_secret') ||
      keySecret.includes('your_razorpay') ||
      keyId === 'rzp_test_EditedKey2026';

    let isSignatureValid = false;

    if (isSandboxKey) {
      isSignatureValid = true;
    } else if (razorpay_order_id && razorpay_signature) {
      try {
        const text = `${razorpay_order_id}|${razorpay_payment_id}`;
        const generatedSignature = crypto
          .createHmac('sha256', keySecret)
          .update(text)
          .digest('hex');

        const genBuf = Buffer.from(generatedSignature, 'utf8');
        const sigBuf = Buffer.from(String(razorpay_signature), 'utf8');
        isSignatureValid = genBuf.length === sigBuf.length && crypto.timingSafeEqual(genBuf, sigBuf);
      } catch {
        isSignatureValid = false;
      }
    }

    if (!isSignatureValid) {
      return NextResponse.json({ error: 'Payment signature verification failed.' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const paidAmountInput = Number(amount) || 0;
    const retrievedPayment = await fetchRazorpayPaymentDetails({
      paymentId: razorpay_payment_id,
      keyId,
      keySecret,
      isSandboxKey,
      fallbackAmount: paidAmountInput,
      fallbackMethod: paymentMethod,
      razorpayOrderId: razorpay_order_id,
      customerEmail,
      customerPhone,
    });

    const verifiedAmount = retrievedPayment.amount || paidAmountInput;
    const resolvedMethod = retrievedPayment.method || paymentMethod || 'Razorpay Checkout';
    const paymentTimestamp = retrievedPayment.capturedAt || now;

    const ship = shippingDetails && typeof shippingDetails === 'object'
      ? {
          shippingName: shippingDetails.shippingName ? sanitizePlainText(shippingDetails.shippingName, 100) : undefined,
          shippingPhone: shippingDetails.shippingPhone ? sanitizePlainText(shippingDetails.shippingPhone, 25) : undefined,
          shippingAddress: shippingDetails.shippingAddress ? sanitizePlainText(shippingDetails.shippingAddress, 500) : undefined,
          shippingCity: shippingDetails.shippingCity ? sanitizePlainText(shippingDetails.shippingCity, 100) : undefined,
          shippingState: shippingDetails.shippingState ? sanitizePlainText(shippingDetails.shippingState, 100) : undefined,
          shippingPincode: shippingDetails.shippingPincode ? sanitizePlainText(shippingDetails.shippingPincode, 12) : undefined,
        }
      : {};

    const targetIds: string[] = Array.isArray(orderIds) && orderIds.length > 0
      ? orderIds.filter(Boolean)
      : (orderId ? [orderId] : []);

    let updatedRecord: any = null;
    const updatedRecords: any[] = [];

    if (orderType === 'custom_portrait' && targetIds.length > 0) {
      const existing = getCustomPortraitOrderById(targetIds[0]);
      if (existing) {
        const effectiveAmount = verifiedAmount || existing.approvedPrice || existing.quotedPrice;
        updatedRecord = updateCustomPortraitOrder(
          existing.orderId,
          {
            status: 'payment_pending',
            paymentStatus: 'payment_submitted',
            paymentAmount: effectiveAmount,
            paymentMethod: resolvedMethod,
            paymentTransactionRef: razorpay_payment_id,
            razorpayOrderId: razorpay_order_id || undefined,
            paymentDate: paymentTimestamp,
            paymentDetails: retrievedPayment,
            ...ship,
          },
          customerName || existing.customerName || 'Customer',
          `Razorpay payment of ₹${Number(effectiveAmount).toLocaleString('en-IN')} (${resolvedMethod}) received (Payment ID: ${razorpay_payment_id}, Order: ${razorpay_order_id || 'N/A'}). Ready for Owner Verification.`
        );
        if (updatedRecord) updatedRecords.push(updatedRecord);
      }
    } else if (orderType === 'project_request' && targetIds.length > 0) {
      const existing = getProjectRequestById(targetIds[0]);
      if (existing) {
        updatedRecord = payProjectRequest(existing.id, {
          paymentMethod: resolvedMethod,
          transactionRef: razorpay_payment_id,
          razorpayOrderId: razorpay_order_id || undefined,
          amount: verifiedAmount || existing.quotedPrice || undefined,
          paymentDate: paymentTimestamp,
          paymentDetails: retrievedPayment,
          ...ship,
        });
        if (updatedRecord) updatedRecords.push(updatedRecord);
      }
    } else if (orderType === 'similar_piece' && targetIds.length > 0) {
      const existing = getInquiryById(targetIds[0]);
      if (existing) {
        const effectiveAmount = verifiedAmount || Number(existing.quotePrice) || 0;
        updatedRecord = updateSimilarPieceWorkflow(existing.id, {
          workflowStatus: 'payment_submitted',
          paymentStatus: 'payment_submitted',
          paymentAmount: effectiveAmount,
          paymentMethod: resolvedMethod,
          paymentTransactionRef: razorpay_payment_id,
          razorpayOrderId: razorpay_order_id || undefined,
          paymentDate: paymentTimestamp,
          paymentDetails: retrievedPayment,
          ...ship,
          actor: customerName || existing.name || 'Customer',
          note: `Razorpay payment of ₹${Number(effectiveAmount).toLocaleString('en-IN')} (${resolvedMethod}) submitted (Payment ID: ${razorpay_payment_id}). Awaiting owner verification.`,
        });
        if (updatedRecord) updatedRecords.push(updatedRecord);
      }
    } else if (orderType === 'shop_order' && targetIds.length > 0) {
      for (const shopOrdId of targetIds) {
        const existing = getShopOrderById(shopOrdId);
        if (existing) {
          const rec = updateShopOrder(
            existing.orderId,
            {
              paymentStatus: 'paid',
              paymentMethod: resolvedMethod,
              paymentTransactionRef: razorpay_payment_id,
              razorpayOrderId: razorpay_order_id || undefined,
              paymentDate: paymentTimestamp,
              paymentDetails: retrievedPayment,
            },
            customerName || existing.customerName || 'Customer',
            `Payment verified via Razorpay (${resolvedMethod}, Payment ID: ${razorpay_payment_id}).`
          );
          if (rec) {
            updatedRecords.push(rec);
            if (!updatedRecord) updatedRecord = rec;
          }
        }
      }
    }

    if (targetIds.length > 0 && updatedRecords.length === 0) {
      return NextResponse.json(
        { error: `Order record (${targetIds.join(', ')}) not found for verification.` },
        { status: 404 }
      );
    }

    // Trigger owner notification and customer paid receipt/bill email
    try {
      const resolvedCustomerName = customerName || updatedRecord?.customerName || updatedRecord?.name || 'Patron';
      const resolvedCustomerEmail = customerEmail || updatedRecord?.customerEmail || updatedRecord?.email || '';
      const resolvedCustomerPhone = customerPhone || ship.shippingPhone || updatedRecord?.customerPhone || '';

      const shipSummary = ship.shippingAddress
        ? `${ship.shippingName || resolvedCustomerName}, ${ship.shippingAddress}, ${ship.shippingCity || ''}${ship.shippingState ? `, ${ship.shippingState}` : ''} - ${ship.shippingPincode || ''} (${resolvedCustomerPhone})`
        : (updatedRecord?.shippingAddress || '');

      const billItems: OrderBillItem[] =
        orderType === 'shop_order' && updatedRecords.length > 0
          ? updatedRecords.map((rec: any) => ({
              title: String(rec.productName || 'Original Artwork'),
              artistName: rec.artistName ? String(rec.artistName) : undefined,
              quantity: Number(rec.quantity || 1),
              unitPrice: Number(rec.itemPrice || rec.totalAmount || 0),
              lineTotal: Number(rec.totalAmount || 0),
            }))
          : orderType === 'custom_portrait' && updatedRecord
            ? [
                {
                  title: String(updatedRecord.title || 'Custom Portrait Commission'),
                  subtitle: [updatedRecord.medium, updatedRecord.size, updatedRecord.frame].filter(Boolean).join(' • '),
                  artistName: updatedRecord.artistName ? String(updatedRecord.artistName) : undefined,
                  quantity: 1,
                  unitPrice: Number(verifiedAmount || updatedRecord.paymentAmount || updatedRecord.approvedPrice || 0),
                  lineTotal: Number(verifiedAmount || updatedRecord.paymentAmount || updatedRecord.approvedPrice || 0),
                },
              ]
            : orderType === 'project_request' && updatedRecord
              ? [
                  {
                    title: String(updatedRecord.artworkType || 'Custom Art Project'),
                    subtitle: [updatedRecord.preferredSize, updatedRecord.artworkSurface].filter(Boolean).join(' • '),
                    quantity: 1,
                    unitPrice: Number(verifiedAmount || updatedRecord.quotedPrice || 0),
                    lineTotal: Number(verifiedAmount || updatedRecord.quotedPrice || 0),
                  },
                ]
              : [
                  {
                    title: String(updatedRecord?.metadata?.productTitle || 'Artiste Viva Artwork Order'),
                    artistName: updatedRecord?.metadata?.artistName ? String(updatedRecord.metadata.artistName) : undefined,
                    quantity: 1,
                    unitPrice: Number(verifiedAmount || 0),
                    lineTotal: Number(verifiedAmount || 0),
                  },
                ];

      const totalBillAmount: number =
        Number(verifiedAmount || 0) ||
        billItems.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0);

      await Promise.allSettled([
        sendOwnerEventNotification({
          eventType: 'Customer Payment Received',
          title: `Payment Received (${orderType.replace('_', ' ')}): ₹${Number(verifiedAmount).toLocaleString('en-IN')}`,
          referenceId: targetIds.join(', ') || razorpay_payment_id,
          customerName: resolvedCustomerName,
          customerEmail: resolvedCustomerEmail,
          customerPhone: resolvedCustomerPhone,
          details: [
            `Amount: ₹${Number(verifiedAmount).toLocaleString('en-IN')}`,
            `Payment Method: ${resolvedMethod}`,
            `Razorpay Payment ID: ${razorpay_payment_id}`,
            razorpay_order_id ? `Razorpay Order ID: ${razorpay_order_id}` : '',
            `Timestamp: ${new Date(paymentTimestamp).toLocaleString('en-IN')}`,
            `Shipping Address: ${shipSummary || 'See order record'}`,
          ]
            .filter(Boolean)
            .join('\n'),
          metadata: {
            orderType,
            orderIds: targetIds,
            retrievedPayment,
            shippingDetails: ship,
          },
          linkPath: '/admin/artists',
        }),
        resolvedCustomerEmail
          ? sendCustomerOrderBillEmail({
              orderType,
              orderIds: targetIds.length > 0 ? targetIds : [razorpay_payment_id],
              customerName: resolvedCustomerName,
              customerEmail: resolvedCustomerEmail,
              customerPhone: resolvedCustomerPhone,
              items: billItems,
              totalAmount: totalBillAmount,
              paymentStatus: orderType === 'shop_order' ? 'paid' : 'payment_submitted',
              paymentMethod: resolvedMethod,
              paymentId: razorpay_payment_id,
              razorpayOrderId: razorpay_order_id || undefined,
              shippingAddress: shipSummary || undefined,
              orderDate: paymentTimestamp,
            })
          : Promise.resolve(),
      ]);
    } catch {}

    return NextResponse.json({
      success: true,
      message:
        orderType === 'shop_order'
          ? 'Payment verified successfully via Razorpay.'
          : 'Razorpay payment details captured and sent to Owner Portal for verification.',
      paymentId: razorpay_payment_id,
      orderId: targetIds[0] || orderId,
      orderIds: targetIds,
      orderType,
      paymentDetails: retrievedPayment,
      record: updatedRecord,
      records: updatedRecords,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: safeErrorMessage(err, 'Razorpay payment verification failed.') },
      { status: 500 }
    );
  }
}
