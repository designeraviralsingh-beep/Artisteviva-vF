import { NextResponse } from 'next/server';
import { createShopOrder, getPaymentSettings, getShopProductById, getShopProductBySlug } from '@/lib/db';
import { sendCustomerOrderBillEmail, sendOwnerEventNotification } from '@/lib/notifications';
import { isValidIndianPincodeFormat, validateIndianAddress } from '@/lib/indiaLocations';
import { applyRateLimit } from '@/lib/rateLimit';
import {
  safeErrorMessage,
  sanitizeEmail,
  sanitizePhone,
  sanitizePlainText,
  sanitizeSafeUrl,
} from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const rateLimited = applyRateLimit(req, {
    bucket: 'shop-checkout',
    limit: 25,
    windowMs: 10 * 60 * 1000,
  });
  if (rateLimited) return rateLimited;

  try {
    const body = await req.json();
    const customerName = sanitizePlainText(body.customerName || body.name, 100);
    const customerEmail = sanitizeEmail(body.customerEmail || body.email);
    const customerPhone = sanitizePhone(body.customerPhone || body.phone);

    const rawAddress = body.shippingAddress || body.address;
    let shippingAddress = '';
    let city = sanitizePlainText(body.city, 100);
    let state = sanitizePlainText(body.state, 100);
    let pincode = sanitizePlainText(body.pincode || body.postalCode, 12);

    if (typeof rawAddress === 'string') {
      shippingAddress = sanitizePlainText(rawAddress, 500);
    } else if (rawAddress && typeof rawAddress === 'object') {
      shippingAddress = [
        rawAddress.street,
        rawAddress.addressLine,
        rawAddress.city,
        rawAddress.state,
        rawAddress.postalCode || rawAddress.pincode,
      ]
        .map((part) => sanitizePlainText(part, 150))
        .filter(Boolean)
        .join(', ');
      if (!city && rawAddress.city) city = sanitizePlainText(rawAddress.city, 100);
      if (!state && rawAddress.state) state = sanitizePlainText(rawAddress.state, 100);
      if (!pincode && (rawAddress.postalCode || rawAddress.pincode)) {
        pincode = sanitizePlainText(rawAddress.postalCode || rawAddress.pincode, 12);
      }
    }

    const paymentSettings = getPaymentSettings();
    if (!paymentSettings.razorpayEnabled) {
      return NextResponse.json(
        { error: 'Razorpay online checkout is currently paused by the atelier.' },
        { status: 400 }
      );
    }

    const items = Array.isArray(body.items) ? body.items : [];
    const requestedMethod = typeof body.paymentMethod === 'string' ? body.paymentMethod : '';
    if (requestedMethod && !requestedMethod.toLowerCase().includes('razorpay')) {
      return NextResponse.json(
        { error: 'Only Razorpay online payment is supported.' },
        { status: 400 }
      );
    }
    const paymentMethod = 'Razorpay (UPI, Cards, NetBanking)';

    if (!customerName || !customerEmail || !shippingAddress) {
      return NextResponse.json(
        { error: 'Name, valid email, and shipping address are required' },
        { status: 400 }
      );
    }

    if (pincode && !isValidIndianPincodeFormat(pincode)) {
      return NextResponse.json(
        { error: 'Please enter a valid 6-digit Indian PIN Code (e.g. 400001).' },
        { status: 400 }
      );
    }

    if (state && state.toLowerCase() !== 'india' && city && pincode) {
      const addrCheck = validateIndianAddress({ streetAddress: shippingAddress, city, state, pincode });
      if (!addrCheck.valid) {
        return NextResponse.json({ error: addrCheck.error }, { status: 400 });
      }
    }

    if (items.length === 0 || items.length > 25) {
      return NextResponse.json(
        { error: items.length === 0 ? 'Your shopping bag is empty' : 'Too many items in one checkout' },
        { status: 400 }
      );
    }

    const createdOrders = [];
    for (const item of items) {
      const rawId = sanitizePlainText(item?.id, 80);
      const rawSlug = sanitizePlainText(item?.slug, 120);
      const dbProduct =
        (rawId ? getShopProductById(rawId) : null) ||
        (rawSlug ? getShopProductBySlug(rawSlug) : null);

      const qty = Math.min(50, Math.max(1, Math.floor(Number(item?.quantity) || 1)));
      // Prefer authoritative catalog price when product exists in DB
      const itemPrice = dbProduct ? Number(dbProduct.price) : Number(item?.price) || 0;
      if (itemPrice <= 0) {
        return NextResponse.json({ error: 'Invalid item price in shopping bag.' }, { status: 400 });
      }

      const order = createShopOrder({
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        city,
        state,
        pincode,
        productId: dbProduct ? String(dbProduct.id) : rawId || 'custom-shop-item',
        productName: dbProduct ? dbProduct.title : sanitizePlainText(item?.name || item?.title, 200) || 'Original Art',
        productSlug: dbProduct?.slug || rawSlug || undefined,
        productImage: sanitizeSafeUrl(
          dbProduct?.images?.[0] || item?.image || item?.images?.[0],
          { allowRelative: true }
        ) || undefined,
        artistName: dbProduct?.artisanName || sanitizePlainText(item?.artist, 100) || 'Artiste Viva Artisan',
        quantity: qty,
        itemPrice,
        discountAmount: 0,
        shippingCharges: 0,
        paymentStatus: 'unpaid',
        paymentMethod,
        paymentTransactionRef: 'AWAITING_RAZORPAY',
      });
      createdOrders.push(order);
    }

    try {
      const totalOrderValue = createdOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
      const formattedAddress = `${shippingAddress}${city ? `, ${city}` : ''}${state ? `, ${state}` : ''}${pincode ? ` - ${pincode}` : ''}`;

      await Promise.allSettled([
        sendOwnerEventNotification({
          eventType: 'New Shop Order',
          title: `New Shop Order Placed (${createdOrders.map((o) => o.orderId).join(', ')})`,
          referenceId: createdOrders.map((o) => o.orderId).join(', '),
          customerName,
          customerEmail,
          customerPhone,
          details: [
            `Items: ${createdOrders.map((o) => `${o.productName} x${o.quantity} (₹${o.totalAmount})`).join(', ')}`,
            `Total Amount: ₹${totalOrderValue.toLocaleString('en-IN')}`,
            `Shipping Address: ${formattedAddress}`,
          ].join('\n'),
          linkPath: '/admin/artists',
        }),
        sendCustomerOrderBillEmail({
          orderType: 'shop_order',
          orderIds: createdOrders.map((o) => o.orderId),
          customerName,
          customerEmail,
          customerPhone,
          items: createdOrders.map((o) => ({
            title: o.productName,
            artistName: o.artistName,
            quantity: Number(o.quantity || 1),
            unitPrice: Number(o.itemPrice || 0),
            lineTotal: Number(o.totalAmount || 0),
          })),
          totalAmount: totalOrderValue,
          paymentStatus: 'unpaid',
          paymentMethod,
          shippingAddress: formattedAddress,
        }),
      ]);
    } catch {}

    return NextResponse.json({
      success: true,
      message: 'Shop order placed successfully!',
      orders: createdOrders,
      orderIds: createdOrders.map((o) => o.orderId),
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: safeErrorMessage(err, 'Checkout failed') },
      { status: 500 }
    );
  }
}
