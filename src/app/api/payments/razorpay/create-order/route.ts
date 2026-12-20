import { NextResponse } from 'next/server';
import { getPaymentSettings } from '@/lib/db';
import { applyRateLimit } from '@/lib/rateLimit';
import { safeErrorMessage } from '@/lib/security';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(req: Request) {
  const rateLimited = applyRateLimit(req, {
    bucket: 'razorpay-create-order',
    limit: 30,
    windowMs: 10 * 60 * 1000,
  });
  if (rateLimited) return rateLimited;

  try {
    const paymentSettings = getPaymentSettings();
    if (!paymentSettings.razorpayEnabled) {
      return NextResponse.json(
        { error: 'Online Razorpay checkout is currently disabled by the atelier.' },
        { status: 400 }
      );
    }

    const body = await req.json();
    const amount = Number(body.amount);
    const currency = (body.currency || paymentSettings.currency || 'INR').toUpperCase();
    const orderId = body.orderId || `AV-ORDER-${Date.now().toString().slice(-6)}`;
    const orderType = body.orderType || 'custom_portrait';
    const customerName = body.customerName || '';
    const customerEmail = body.customerEmail || '';
    const notes = body.notes || {};

    if (!amount || isNaN(amount) || amount <= 0) {
      return NextResponse.json({ error: 'Valid payment amount is required.' }, { status: 400 });
    }

    const amountInPaise = Math.round(amount * 100);
    const keyId =
      (paymentSettings.razorpayKeyId || '').trim() ||
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
      process.env.RAZORPAY_KEY_ID ||
      'rzp_test_ArtisteVivaKey2026';
    const keySecret =
      (paymentSettings.razorpayKeySecret || '').trim() ||
      process.env.RAZORPAY_KEY_SECRET ||
      'art_viva_razorpay_secret_dev_2026';

    const isPlaceholderKey =
      !keyId ||
      !keySecret ||
      keyId.startsWith('rzp_test_ArtisteViva') ||
      keyId.includes('your_razorpay') ||
      keySecret.startsWith('art_viva_razorpay_secret') ||
      keySecret.includes('your_razorpay') ||
      keyId === 'rzp_test_EditedKey2026';

    const methods = {
      upi: Boolean(paymentSettings.upiEnabled),
      card: Boolean(paymentSettings.cardsEnabled),
      netbanking: Boolean(paymentSettings.netbankingEnabled),
    };

    const sanitizedReceipt = String(body.receipt || orderId || `rcpt_${Date.now()}`)
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 40) || `rcpt_${Date.now()}`;

    const safeNotes: Record<string, string> = {
      orderId: String(orderId).slice(0, 250),
      orderType: String(orderType).slice(0, 250),
    };
    if (Array.isArray(body.orderIds) && body.orderIds.length > 0) {
      safeNotes.orderIds = body.orderIds.map(String).join(',').slice(0, 250);
    }
    if (customerName) safeNotes.customerName = String(customerName).slice(0, 250);
    if (customerEmail) safeNotes.customerEmail = String(customerEmail).slice(0, 250);
    if (notes && typeof notes === 'object') {
      for (const [k, v] of Object.entries(notes)) {
        if (v !== undefined && v !== null && Object.keys(safeNotes).length < 14) {
          safeNotes[String(k).slice(0, 40)] = String(v).slice(0, 250);
        }
      }
    }

    // If real Razorpay credentials are configured in Owner Portal, create a live/test order via Razorpay API
    if (!isPlaceholderKey) {
      const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const res = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHeader,
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency,
          receipt: sanitizedReceipt,
          notes: safeNotes,
        }),
      });

      if (!res.ok) {
        let errorDesc = 'Razorpay API rejected the payment initialization. Please verify your Key ID and Key Secret in Owner Portal > Payment Settings.';
        try {
          const errJson = await res.json();
          if (errJson?.error?.description) {
            errorDesc = `Razorpay Error: ${errJson.error.description}`;
          }
        } catch {}
        return NextResponse.json({ error: errorDesc }, { status: res.status >= 400 && res.status < 500 ? res.status : 502 });
      }

      const rzpData = await res.json();
      return NextResponse.json({
        success: true,
        orderId: rzpData.id,
        amount: rzpData.amount,
        currency: rzpData.currency,
        keyId,
        isSandbox: false,
        provider: 'razorpay_live',
        methods,
      });
    }

    // Built-in sandbox / test order for local testing when placeholder keys are active
    const simulatedOrderId = `order_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    return NextResponse.json({
      success: true,
      orderId: simulatedOrderId,
      amount: amountInPaise,
      currency,
      keyId,
      isSandbox: true,
      provider: 'razorpay_sandbox',
      methods,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: safeErrorMessage(err, 'Failed to initialize Razorpay order.') },
      { status: 500 }
    );
  }
}
