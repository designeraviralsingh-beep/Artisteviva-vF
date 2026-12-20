/**
 * Artiste Viva - Razorpay Payment Integration Utility
 * Handles dynamic script loading, live Razorpay Checkout, interactive Sandbox Checkout,
 * order initialization, multi-order verification, and live-sync broadcasts.
 */

import { emitLiveSync } from '@/lib/liveSync';

declare global {
  interface Window {
    Razorpay?: any;
  }
}

let scriptLoadingPromise: Promise<boolean> | null = null;

export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  if (scriptLoadingPromise) return scriptLoadingPromise;

  scriptLoadingPromise = new Promise((resolve) => {
    const existing = document.querySelector('script[src*="checkout.razorpay.com"]');
    if (existing) {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      // Remove stale/failed script element so retries always reload cleanly
      existing.remove();
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => {
      scriptLoadingPromise = null;
      resolve(Boolean(window.Razorpay));
    };
    script.onerror = () => {
      scriptLoadingPromise = null;
      script.remove();
      console.warn('Failed to load Razorpay checkout script from CDN.');
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return scriptLoadingPromise;
}

export interface InitiatePaymentOptions {
  amount: number;
  orderId: string;
  orderIds?: string[];
  orderType: 'custom_portrait' | 'project_request' | 'shop_order' | 'similar_piece';
  title?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingDetails?: {
    shippingName?: string;
    shippingPhone?: string;
    shippingAddress?: string;
    shippingCity?: string;
    shippingState?: string;
    shippingPincode?: string;
  };
  onSuccess: (result: { paymentId: string; orderId: string; rzpOrderId: string }) => void;
  onError: (error: { message: string }) => void;
  onDismiss?: () => void;
}

/**
 * Interactive Razorpay Sandbox Checkout Modal used when dev/test placeholder keys
 * are configured (avoiding crashes on Razorpay CDN with placeholder keys).
 */
function openSandboxRazorpayModal(params: {
  orderId: string;
  rzpOrderId: string;
  amount: number;
  currency: string;
  title: string;
  customerName: string;
  customerEmail: string;
  methods?: { upi?: boolean; card?: boolean; netbanking?: boolean };
  onConfirm: (selectedMethodLabel: string) => Promise<void>;
  onCancel: () => void;
}) {
  const existingOverlay = document.getElementById('av-razorpay-sandbox-modal');
  if (existingOverlay) existingOverlay.remove();

  const overlay = document.createElement('div');
  overlay.id = 'av-razorpay-sandbox-modal';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:99999;background:rgba(15,15,13,0.72);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,-apple-system,sans-serif;';

  const card = document.createElement('div');
  card.style.cssText =
    'width:100%;max-width:410px;background:#FFFFFF;color:#121110;border-radius:12px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.4);border:1px solid #E8E1D4;';

  const displayAmount = (params.amount / 100).toLocaleString('en-IN');
  const symbol = params.currency === 'USD' ? '$' : params.currency === 'EUR' ? '€' : params.currency === 'GBP' ? '£' : '₹';

  const methodOptions = [
    params.methods?.upi !== false ? { id: 'UPI (Google Pay / PhonePe / Paytm)', label: 'UPI • GPay, PhonePe, Paytm' } : null,
    params.methods?.card !== false ? { id: 'Credit / Debit Card', label: 'Cards • Visa, Mastercard, RuPay' } : null,
    params.methods?.netbanking !== false ? { id: 'NetBanking', label: 'NetBanking • All Indian Banks' } : null,
  ].filter(Boolean) as Array<{ id: string; label: string }>;

  if (methodOptions.length === 0) {
    methodOptions.push({ id: 'UPI / Test Card', label: 'Razorpay Test Checkout' });
  }

  let selectedMethod = methodOptions[0].id;

  const esc = (str: string) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  card.innerHTML = `
    <div style="background:linear-gradient(135deg,#121110,#2B261E);color:#FAF8F5;padding:18px 20px;display:flex;align-items:center;justify-content:space-between;">
      <div>
        <div style="font-size:10px;letter-spacing:0.14em;text-transform:uppercase;color:#FACC15;font-weight:700;">Razorpay Test Checkout (Sandbox)</div>
        <div style="font-size:17px;font-weight:700;margin-top:2px;">Artiste Viva Atelier</div>
        <div style="font-size:11px;color:#D1C9BD;margin-top:2px;">${esc(params.title)}</div>
      </div>
      <div style="text-align:right;">
        <div style="font-size:18px;font-weight:800;color:#FACC15;">${symbol}${esc(displayAmount)}</div>
        <div style="font-size:10px;color:#A8A196;font-family:monospace;">${esc(params.orderId)}</div>
      </div>
    </div>
    <div style="padding:18px 20px;">
      <div style="font-size:11px;color:#6F6A60;margin-bottom:10px;background:#FAF8F2;border:1px solid #E8E1D4;border-radius:6px;padding:8px 10px;">
        Sandbox Mode is active (configure live keys in <strong>Owner Portal &rsaquo; Payments</strong> for live Razorpay charges).
      </div>
      <div style="font-size:12px;font-weight:700;color:#121110;margin-bottom:8px;">Select Payment Option</div>
      <div id="av-rzp-methods" style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px;">
        ${methodOptions
          .map(
            (m, i) => `
          <label style="display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid ${i === 0 ? '#B99A5B' : '#E8E1D4'};background:${i === 0 ? '#FAF6EE' : '#FFFFFF'};border-radius:8px;cursor:pointer;font-size:12px;font-weight:600;color:#121110;">
            <input type="radio" name="av_rzp_method" value="${esc(m.id)}" ${i === 0 ? 'checked' : ''} style="accent-color:#B99A5B;" />
            <span>${esc(m.label)}</span>
          </label>
        `
          )
          .join('')}
      </div>
      <div id="av-rzp-status" style="display:none;font-size:12px;margin-bottom:12px;padding:8px 10px;border-radius:6px;background:#FEF2F2;color:#B91C1C;border:1px solid #FECACA;"></div>
      <div style="display:flex;gap:10px;">
        <button id="av-rzp-cancel" type="button" style="flex:1;padding:11px 14px;border:1px solid #D4CBBC;background:#FAF8F5;color:#4A463E;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">Cancel</button>
        <button id="av-rzp-pay" type="button" style="flex:2;padding:11px 16px;border:none;background:#B99A5B;color:#121110;border-radius:8px;font-size:12px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;cursor:pointer;">Pay ${symbol}${esc(displayAmount)} Now</button>
      </div>
    </div>
  `;

  overlay.appendChild(card);
  document.body.appendChild(overlay);

  const radios = card.querySelectorAll<HTMLInputElement>('input[name="av_rzp_method"]');
  radios.forEach((r) => {
    r.addEventListener('change', () => {
      selectedMethod = r.value;
    });
  });

  const payBtn = card.querySelector<HTMLButtonElement>('#av-rzp-pay')!;
  const cancelBtn = card.querySelector<HTMLButtonElement>('#av-rzp-cancel')!;
  const statusEl = card.querySelector<HTMLDivElement>('#av-rzp-status')!;

  cancelBtn.addEventListener('click', () => {
    overlay.remove();
    params.onCancel();
  });

  payBtn.addEventListener('click', async () => {
    payBtn.disabled = true;
    cancelBtn.disabled = true;
    payBtn.textContent = 'Verifying Escrow Payment...';
    statusEl.style.display = 'none';
    try {
      await params.onConfirm(selectedMethod);
      overlay.remove();
    } catch (err: any) {
      payBtn.disabled = false;
      cancelBtn.disabled = false;
      payBtn.textContent = `Pay ${symbol}${displayAmount} Now`;
      statusEl.textContent = err?.message || 'Sandbox verification failed.';
      statusEl.style.display = 'block';
    }
  });
}

export async function initiateRazorpayPayment(options: InitiatePaymentOptions) {
  const {
    amount,
    orderId,
    orderIds,
    orderType,
    title = 'Artisan Commission Escrow Payment',
    customerName = '',
    customerEmail = '',
    customerPhone = '',
    shippingDetails,
    onSuccess,
    onError,
    onDismiss,
  } = options;

  try {
    // 1. Create order on backend
    const createRes = await fetch('/api/payments/razorpay/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({
        amount,
        orderId,
        orderIds,
        orderType,
        customerName,
        customerEmail,
      }),
    });

    let orderData: any = {};
    try {
      orderData = await createRes.json();
    } catch {
      orderData = { error: `Gateway initialization failed (HTTP ${createRes.status}).` };
    }
    if (!createRes.ok || !orderData.success) {
      throw new Error(orderData.error || 'Failed to initialize payment gateway.');
    }

    const verifyPaymentOnServer = async (payload: {
      paymentId: string;
      rzpOrderId: string;
      signature: string;
      paymentMethod?: string;
    }) => {
      const verifyRes = await fetch('/api/payments/razorpay/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          razorpay_payment_id: payload.paymentId,
          razorpay_order_id: payload.rzpOrderId,
          razorpay_signature: payload.signature,
          paymentMethod: payload.paymentMethod,
          orderId,
          orderIds,
          orderType,
          amount,
          customerEmail,
          customerName,
          customerPhone,
          shippingDetails,
        }),
      });

      let verifyData: any = {};
      try {
        verifyData = await verifyRes.json();
      } catch {
        verifyData = { error: `Server verification error (HTTP ${verifyRes.status}).` };
      }
      if (!verifyRes.ok || !verifyData.success) {
        throw new Error(verifyData.error || 'Payment verification failed on server.');
      }

      emitLiveSync(['orders', 'project_requests', 'inquiries']);
      onSuccess({
        paymentId: payload.paymentId,
        orderId,
        rzpOrderId: payload.rzpOrderId,
      });
    };

    // 2. Sandbox mode (built-in dev/demo keys): use interactive in-browser sandbox modal
    if (orderData.isSandbox) {
      openSandboxRazorpayModal({
        orderId,
        rzpOrderId: orderData.orderId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        title,
        customerName,
        customerEmail,
        methods: orderData.methods,
        onConfirm: async (selectedMethodLabel) => {
          const sandboxPaymentId = `pay_sandbox_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
          await verifyPaymentOnServer({
            paymentId: sandboxPaymentId,
            rzpOrderId: orderData.orderId,
            signature: 'sandbox_verified_signature',
            paymentMethod: selectedMethodLabel || 'Razorpay Sandbox',
          });
        },
        onCancel: () => {
          if (onDismiss) onDismiss();
        },
      });
      return;
    }

    // 3. Real Razorpay keys configured: load official Razorpay SDK and open live modal
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded || !window.Razorpay) {
      throw new Error('Could not load Razorpay checkout script from checkout.razorpay.com. Please check your internet connection or ad-blocker and try again.');
    }

    let settled = false;

    const rzpOptions: any = {
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency || 'INR',
      name: 'Artiste Viva Atelier',
      description: title,
      image: '/logo.png',
      order_id: orderData.orderId,
      prefill: {
        name: customerName,
        email: customerEmail,
        contact: customerPhone,
      },
      method: {
        upi: orderData.methods?.upi !== false,
        card: orderData.methods?.card !== false,
        netbanking: orderData.methods?.netbanking !== false,
      },
      notes: {
        internalOrderId: orderId,
        orderType,
      },
      theme: {
        color: '#B99A5B',
      },
      handler: async function (response: any) {
        settled = true;
        try {
          await verifyPaymentOnServer({
            paymentId: response.razorpay_payment_id,
            rzpOrderId: response.razorpay_order_id || orderData.orderId,
            signature: response.razorpay_signature || '',
          });
        } catch (vErr: any) {
          onError({ message: vErr.message || 'Error communicating with payment verification server.' });
        }
      },
      modal: {
        ondismiss: function () {
          if (!settled && onDismiss) onDismiss();
        },
      },
    };

    const razorpayInstance = new window.Razorpay(rzpOptions);
    razorpayInstance.on('payment.failed', function (resp: any) {
      settled = true;
      onError({
        message: resp?.error?.description || 'Payment was declined or cancelled.',
      });
    });
    razorpayInstance.open();
  } catch (err: any) {
    onError({ message: err.message || 'An error occurred while launching payment.' });
  }
}
