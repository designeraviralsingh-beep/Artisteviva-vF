import assert from 'node:assert/strict';
import { 
  createCustomPortraitOrder, 
  getCustomPortraitOrderById,
  updateCustomPortraitOrder,
  createProjectRequest,
  getProjectRequestById,
  verifyProjectRequestPayment,
  createShopOrder,
  getShopOrderById
} from '../src/lib/db.ts';

async function getBaseUrl() {
  if (process.env.TEST_PORT) return `http://localhost:${process.env.TEST_PORT}`;
  const isV2 = process.cwd().includes('-v2');
  const preferredPort = isV2 ? 3001 : 3000;
  const fallbackPort = isV2 ? 3000 : 3001;
  try {
    const r = await fetch(`http://localhost:${preferredPort}/api/public/contact-settings`);
    if (r.ok) return `http://localhost:${preferredPort}`;
  } catch {}
  return `http://localhost:${fallbackPort}`;
}

async function runRazorpayTests() {
  const BASE_URL = await getBaseUrl();
  console.log(`--- Running Razorpay Payment Gateway Tests on ${BASE_URL} ---`);

  // 1. Invalid order creation validation
  console.log('1. Testing POST /api/payments/razorpay/create-order with invalid amount...');
  const invalidRes = await fetch(`${BASE_URL}/api/payments/razorpay/create-order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount: 0 }),
  });
  assert.equal(invalidRes.status, 400, 'Invalid amount must return 400');
  const invalidJson = await invalidRes.json();
  assert.ok(invalidJson.error.includes('Valid payment amount is required'));
  console.log('   ✓ Invalid amount correctly rejected with 400');

  // 2. Valid order creation
  console.log('2. Testing POST /api/payments/razorpay/create-order with valid payload...');
  const createRes = await fetch(`${BASE_URL}/api/payments/razorpay/create-order`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: 4500,
      currency: 'INR',
      orderId: 'AV-CP-RZP-TEST',
      orderType: 'custom_portrait',
      customerName: 'Aarav Patel',
      customerEmail: 'aarav@example.com',
    }),
  });
  assert.equal(createRes.status, 200, 'Valid order creation must return 200');
  const createJson = await createRes.json();
  assert.equal(createJson.success, true);
  assert.equal(createJson.amount, 450000, 'Amount must be 4500 * 100 paise');
  assert.equal(createJson.currency, 'INR');
  assert.ok(createJson.orderId, 'Must return Razorpay orderId');
  assert.ok(createJson.keyId, 'Must return keyId');
  console.log('   ✓ Razorpay order created:', createJson.orderId, 'Paise:', createJson.amount);

  // 3. Missing payment ID on verify
  console.log('3. Testing POST /api/payments/razorpay/verify with missing payment ID...');
  const noPayRes = await fetch(`${BASE_URL}/api/payments/razorpay/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(noPayRes.status, 400, 'Missing payment ID must return 400');
  console.log('   ✓ Missing payment ID correctly rejected with 400');

  // 4. Test Custom Portrait Order Payment Verification
  console.log('4. Testing Custom Portrait Order Escrow Payment Verification...');
  const testCustomOrder = createCustomPortraitOrder({
    customerName: 'Priya Sharma',
    customerEmail: 'priya.sharma.rzp@test.com',
    artistName: 'Sohan Roy',
    title: 'Heritage Charcoal Portrait',
    medium: 'Charcoal on Paper',
    size: '18x24 inches',
    subjects: 1,
    quotedPrice: 3500,
  });

  const testPayId1 = `pay_rzp_${Date.now()}`;
  const verifyCustomRes = await fetch(`${BASE_URL}/api/payments/razorpay/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      razorpay_payment_id: testPayId1,
      razorpay_order_id: createJson.orderId,
      razorpay_signature: 'sandbox_test_signature',
      orderId: testCustomOrder.orderId,
      orderType: 'custom_portrait',
      amount: 3500,
      customerName: 'Priya Sharma',
      customerEmail: 'priya.sharma.rzp@test.com',
      shippingDetails: {
        shippingName: 'Priya Sharma',
        shippingPhone: '+91 98765 43210',
        shippingAddress: '15 Cuffe Parade',
        shippingCity: 'Mumbai',
        shippingState: 'Maharashtra',
        shippingPincode: '400005',
      },
    }),
  });
  assert.equal(verifyCustomRes.status, 200, 'Payment verification must return 200');
  const verifyCustomJson = await verifyCustomRes.json();
  assert.equal(verifyCustomJson.success, true);

  const pendingCustom = getCustomPortraitOrderById(testCustomOrder.orderId);
  assert.ok(pendingCustom);
  assert.equal(pendingCustom.paymentStatus, 'payment_submitted');
  assert.equal(pendingCustom.paymentTransactionRef, testPayId1);
  assert.equal(pendingCustom.status, 'payment_pending');
  assert.equal(pendingCustom.shippingAddress, '15 Cuffe Parade');
  console.log('   ✓ Custom Portrait Order Razorpay payment & shipping captured in Payment Pending (Ref:', testPayId1, ')');

  const verifiedCustom = updateCustomPortraitOrder(testCustomOrder.orderId, {
    status: 'confirmed',
    paymentStatus: 'verified',
    finalOutcome: 'in_progress',
  });
  assert.equal(verifiedCustom?.paymentStatus, 'verified');
  assert.equal(verifiedCustom?.status, 'confirmed');
  assert.equal(verifiedCustom?.finalOutcome, 'in_progress');
  console.log('   ✓ Owner verified Custom Portrait payment & moved to Confirmed / In Progress');

  // 5. Test Project Request Payment Verification
  console.log('5. Testing Project Request Escrow Payment Verification...');
  const testProjectReq = createProjectRequest({
    customerName: 'Priya Sharma',
    customerEmail: 'priya.sharma.rzp@test.com',
    customerPhone: '+91 98765 43210',
    artworkType: 'Oil Painting',
    description: 'Ancestral home architecture',
    preferredSize: '24x36 inches',
    artworkSurface: 'Stretched Canvas',
    budgetFrom: 6000,
    budgetTo: 10000,
  });

  const testPayId2 = `pay_proj_${Date.now()}`;
  const verifyProjRes = await fetch(`${BASE_URL}/api/payments/razorpay/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      razorpay_payment_id: testPayId2,
      razorpay_order_id: `order_proj_${Date.now()}`,
      razorpay_signature: 'sandbox_test_signature',
      orderId: testProjectReq.id,
      orderType: 'project_request',
      amount: 6000,
      customerName: 'Priya Sharma',
      customerEmail: 'priya.sharma.rzp@test.com',
    }),
  });
  assert.equal(verifyProjRes.status, 200, 'Project request payment verification must return 200');
  const verifyProjJson = await verifyProjRes.json();
  assert.equal(verifyProjJson.success, true);

  const updatedProj = getProjectRequestById(testProjectReq.id);
  assert.ok(updatedProj);
  assert.equal(updatedProj.paymentStatus, 'payment_submitted', 'Payment submitted, awaiting owner verification stage (Req 14)');
  assert.equal(updatedProj.status, 'payment_pending', 'Project placed in payment verification stage');
  console.log('   ✓ Project Request payment submitted & placed in verification stage (Ref:', testPayId2, ')');

  // Owner verifies payment (Req 14)
  const verifiedProj = verifyProjectRequestPayment(testProjectReq.id, 'Payment verified via Razorpay webhook');
  assert.equal(verifiedProj.paymentStatus, 'paid');
  assert.equal(verifiedProj.status, 'in_progress');
  console.log('   ✓ Owner verified payment & moved Project Request to in_progress (Req 14)');

  // 6. Test Shop Order Payment Verification
  console.log('6. Testing Shop Order Payment Verification...');
  const testShopOrder = createShopOrder({
    customerName: 'Priya Sharma',
    customerEmail: 'priya.sharma.rzp@test.com',
    shippingAddress: '15 Cuffe Parade',
    city: 'Mumbai',
    pincode: '400005',
    productId: 'prod_shop_001',
    productName: 'Royal Bengal Bengal Tiger in Pen & Ink',
    itemPrice: 8500,
    quantity: 1,
    artistName: 'Vikram Sethi',
  });

  const testPayId3 = `pay_shop_${Date.now()}`;
  const verifyShopRes = await fetch(`${BASE_URL}/api/payments/razorpay/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      razorpay_payment_id: testPayId3,
      razorpay_order_id: `order_shop_${Date.now()}`,
      razorpay_signature: 'sandbox_test_signature',
      orderId: testShopOrder.orderId,
      orderType: 'shop_order',
      amount: 8500,
      customerName: 'Priya Sharma',
      customerEmail: 'priya.sharma.rzp@test.com',
    }),
  });
  assert.equal(verifyShopRes.status, 200, 'Shop order payment verification must return 200');
  const verifyShopJson = await verifyShopRes.json();
  assert.equal(verifyShopJson.success, true);

  const updatedShop = getShopOrderById(testShopOrder.orderId);
  assert.ok(updatedShop);
  assert.equal(updatedShop.paymentStatus, 'paid');
  assert.equal(updatedShop.paymentTransactionRef, testPayId3);
  console.log('   ✓ Shop Order payment verified & marked paid (Ref:', testPayId3, ')');

  console.log('🎉 ALL RAZORPAY PAYMENT GATEWAY TESTS PASSED SUCCESSFULLY! 🎉');
}

runRazorpayTests().catch((err) => {
  console.error('❌ Razorpay Test Failure:', err);
  process.exit(1);
});
