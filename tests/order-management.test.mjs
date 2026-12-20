import assert from 'node:assert';
import {
  getDb,
  getNextSequenceId,
  createCustomPortraitOrder,
  getCustomPortraitOrders,
  getCustomPortraitOrderById,
  updateCustomPortraitOrder,
  getCustomPortraitStats,
  createShopOrder,
  getShopOrders,
  getShopOrderById,
  updateShopOrder,
  getShopStats,
  createOrderIssue,
  getOrderIssues,
  getOrderIssueById,
  resolveOrderIssue,
  getCustomerOrders
} from '../src/lib/db.ts';

console.log('--- Running Artiste Viva Order Management & Issue Reporting Tests ---');

// 1. Unique Sequential Order ID Generator
console.log('1. Testing unique sequential Order ID and Issue ID generation...');
const ordId1 = getNextSequenceId('AV-ORD');
const ordId2 = getNextSequenceId('AV-ORD');
const shopId1 = getNextSequenceId('AV-SHOP');
const issId1 = getNextSequenceId('AV-ISS');

assert.match(ordId1, /^AV-ORD-\d{5}$/, 'Invalid Custom Portrait Order ID format');
assert.match(shopId1, /^AV-SHOP-\d{5}$/, 'Invalid Shop Order ID format');
assert.match(issId1, /^AV-ISS-\d{5}$/, 'Invalid Issue ID format');
assert.notStrictEqual(ordId1, ordId2, 'Order IDs must be strictly unique');
console.log(`   ✓ Sequential IDs generated: ${ordId1}, ${ordId2}, ${shopId1}, ${issId1}`);

// 2. Custom Portrait Order Lifecycle (Submit -> Approve -> Pay -> Progress -> Dispatch -> Deliver)
console.log('2. Testing Custom Portrait Order Complete Lifecycle...');
const customOrder = createCustomPortraitOrder({
  customerName: 'Aarav Patel',
  customerEmail: 'aarav.patel@example.com',
  customerPhone: '+91 91234 56789',
  artistName: 'Ananya Sharma',
  artistSlug: 'ananya-sharma',
  title: 'Parents Silver Jubilee Portrait',
  medium: 'Oil on Canvas',
  size: '16" × 20"',
  subjects: 2,
  description: 'Golden anniversary tribute portrait',
  referenceImages: ['/uploads/ref-1.jpg'],
  quotedPrice: 6500,
});

assert.strictEqual(customOrder.status, 'inquiry', 'Initial status must be inquiry');
assert.strictEqual(customOrder.paymentStatus, 'unpaid', 'Initial payment status must be unpaid');
assert.strictEqual(customOrder.history.length, 1, 'Initial history must contain submission');

// Approve Quote
const approved = updateCustomPortraitOrder(
  customOrder.orderId,
  {
    status: 'payment_pending',
    approvedPrice: 6000,
    approvedAt: new Date().toISOString(),
  },
  'owner@artisteviva.com',
  'Approved at special anniversary discount ₹6,000'
);
assert.strictEqual(approved?.status, 'payment_pending');
assert.strictEqual(approved?.approvedPrice, 6000);
assert.strictEqual(approved?.history.length, 2);

// Customer attempts payment -> Owner verifies
const paid = updateCustomPortraitOrder(
  customOrder.orderId,
  {
    status: 'confirmed',
    paymentStatus: 'verified',
    paymentAmount: 6000,
    paymentTransactionRef: 'TXN-RAZORPAY-882194',
    paymentDate: new Date().toISOString(),
    paymentConfirmedAt: new Date().toISOString(),
    finalOutcome: 'in_progress',
  },
  'owner@artisteviva.com',
  'Verified ₹6,000 via TXN-RAZORPAY-882194'
);
assert.strictEqual(paid?.status, 'confirmed');
assert.strictEqual(paid?.paymentStatus, 'verified');

// Ongoing Artwork progress updates
const inProg = updateCustomPortraitOrder(
  customOrder.orderId,
  { status: 'in_progress' },
  'Ananya Sharma',
  'Primary charcoal layer set'
);
assert.strictEqual(inProg?.status, 'in_progress');

const review = updateCustomPortraitOrder(
  customOrder.orderId,
  {
    status: 'review',
    progressPreviewImage: '/uploads/progress-sample.jpg',
  },
  'Ananya Sharma',
  'HD Preview uploaded for customer approval'
);
assert.strictEqual(review?.status, 'review');

// Dispatch
const dispatched = updateCustomPortraitOrder(
  customOrder.orderId,
  {
    status: 'out_for_delivery',
    courierName: 'BlueDart Air Express',
    trackingId: 'BD-77491029',
    dispatchDate: new Date().toISOString(),
  },
  'owner@artisteviva.com',
  'Insured wooden crate dispatched'
);
assert.strictEqual(dispatched?.status, 'out_for_delivery');
assert.strictEqual(dispatched?.courierName, 'BlueDart Air Express');

// Deliver & Complete
const completed = updateCustomPortraitOrder(
  customOrder.orderId,
  {
    status: 'completed',
    finalOutcome: 'completed',
    deliveryDate: new Date().toISOString(),
    totalTurnaroundDays: 7,
  },
  'owner@artisteviva.com',
  'Delivered to customer doorstep'
);
assert.strictEqual(completed?.status, 'completed');
assert.strictEqual(completed?.finalOutcome, 'completed');
assert.strictEqual(completed?.totalTurnaroundDays, 7);
console.log('   ✓ Custom portrait order lifecycle completed and tracked through audit history');

// 3. Custom Inquiry Rejection
console.log('3. Testing Custom Inquiry Rejection with and without reason...');
const inquiry1 = createCustomPortraitOrder({
  customerName: 'Pooja Roy',
  customerEmail: 'pooja.roy@example.com',
  artistName: 'Mayank',
  title: 'Urgent 24h Portrait',
  medium: 'Watercolor',
  size: 'A4',
  quotedPrice: 2000,
});

const rejected = updateCustomPortraitOrder(
  inquiry1.orderId,
  {
    status: 'rejected',
    finalOutcome: 'rejected',
    rejectionReason: 'Artist studio fully booked for the requested timeline.',
    rejectedAt: new Date().toISOString(),
  },
  'owner@artisteviva.com',
  'Rejected due to tight timeline'
);
assert.strictEqual(rejected?.status, 'rejected');
assert.strictEqual(rejected?.finalOutcome, 'rejected');
assert.ok(rejected?.rejectionReason?.includes('fully booked'));
console.log('   ✓ Inquiry rejection captured with reason and preserved permanently');

// 4. Paid Custom Order Failure
console.log('4. Testing Paid Custom Order Failure (Permanent Record Preserved)...');
const paidFailOrder = createCustomPortraitOrder({
  customerName: 'Kunal Joshi',
  customerEmail: 'kunal.joshi@example.com',
  artistName: 'Rohan Mehta',
  title: 'Ancient Fresco Restoration',
  medium: 'Fresco plaster',
  size: '24" × 36"',
  quotedPrice: 15000,
});
updateCustomPortraitOrder(paidFailOrder.orderId, {
  status: 'confirmed',
  paymentStatus: 'verified',
  paymentAmount: 15000,
  approvedPrice: 15000,
});

const failedOrder = updateCustomPortraitOrder(
  paidFailOrder.orderId,
  {
    status: 'failed',
    finalOutcome: 'failed',
    failureReason: 'Plaster base cracked during firing, material irreparable',
    failureDate: new Date().toISOString(),
    refundStatus: 'requested',
    refundAmount: 15000,
  },
  'owner@artisteviva.com',
  'Material failure during firing'
);
assert.strictEqual(failedOrder?.status, 'failed');
assert.strictEqual(failedOrder?.finalOutcome, 'failed');
assert.strictEqual(failedOrder?.refundStatus, 'requested');
assert.strictEqual(failedOrder?.paymentStatus, 'verified', 'Payment status must remain verified while refund is tracked separately');

// Verify it remains in confirmed custom orders register
const confirmedRegister = getCustomPortraitOrders({ status: 'confirmed_register' });
const foundInRegister = confirmedRegister.find((o) => o.orderId === paidFailOrder.orderId);
assert.ok(foundInRegister, 'Failed paid order must remain in Confirmed Custom Orders register');
console.log('   ✓ Failed custom order preserved in permanent confirmed register with failure reason and separate refund status');

// 5. Shop Order Workflow (Order Placed -> Out for Delivery -> Delivered -> Failed)
console.log('5. Testing Shop Order Workflow...');
const shopOrder = createShopOrder({
  customerName: 'Meera Deshmukh',
  customerEmail: 'meera.deshmukh@example.com',
  customerPhone: '+91 94444 33221',
  shippingAddress: '404 Green Valley, Bandra West',
  city: 'Mumbai',
  state: 'Maharashtra',
  pincode: '400050',
  productId: 'shop-prod-99',
  productName: 'Hand-painted Tanjore Art Gold Foil',
  productSlug: 'tanjore-gold-foil',
  artistName: 'Mayank',
  quantity: 1,
  itemPrice: 7500,
  shippingCharges: 0,
  totalAmount: 7500,
  paymentMethod: 'UPI',
});
assert.match(shopOrder.orderId, /^AV-SHOP-\d{5}$/);
assert.strictEqual(shopOrder.status, 'order_placed');

// Mark Out for Delivery
const shopDispatched = updateShopOrder(
  shopOrder.orderId,
  {
    status: 'out_for_delivery',
    courierName: 'Delhivery Surface',
    trackingId: 'DLV-44821903',
    dispatchDate: new Date().toISOString(),
  },
  'owner@artisteviva.com',
  'Package dispatched via Delhivery'
);
assert.strictEqual(shopDispatched?.status, 'out_for_delivery');

// Mark Delivered
const shopDelivered = updateShopOrder(
  shopOrder.orderId,
  {
    status: 'completed',
    deliveryDate: new Date().toISOString(),
    deliveryDurationDays: 3,
  },
  'owner@artisteviva.com',
  'Delivered to customer'
);
assert.strictEqual(shopDelivered?.status, 'completed');
assert.strictEqual(shopDelivered?.deliveryDurationDays, 3);
console.log('   ✓ Shop order placed, dispatched, and delivered successfully');

// Shop Order Failure
const shopFail = createShopOrder({
  customerName: 'Sunil Verma',
  customerEmail: 'sunil.verma@example.com',
  shippingAddress: 'Plot 8, Civil Lines',
  city: 'Nagpur',
  productId: 'shop-prod-100',
  productName: 'Quilled Art Wall Plate',
  artistName: 'Rohan Mehta',
  itemPrice: 3200,
});
const failedShop = updateShopOrder(
  shopFail.orderId,
  {
    status: 'failed',
    failureReason: 'Courier delivery address unserviceable after 3 attempts',
    failureDate: new Date().toISOString(),
    refundStatus: 'processing',
    refundAmount: 3200,
  },
  'owner@artisteviva.com',
  'Package returned to origin'
);
assert.strictEqual(failedShop?.status, 'failed');
assert.strictEqual(failedShop?.refundStatus, 'processing');
console.log('   ✓ Shop order failure and separate refund status verified');

// 6. Issue Reporting & Resolution
console.log('6. Testing Issue Reporting and Owner Resolution...');
const issue = createOrderIssue({
  orderId: shopOrder.orderId,
  orderType: 'shop',
  customerName: 'Meera Deshmukh',
  customerEmail: 'meera.deshmukh@example.com',
  category: 'Damaged Product',
  description: 'Corner of the wooden outer frame was dented during shipping.',
  evidenceImages: ['/uploads/damaged-corner.jpg'],
});
assert.match(issue.issueId, /^AV-ISS-\d{5}$/);
assert.strictEqual(issue.status, 'pending');

// Check order status was NOT changed automatically
const orderAfterIssue = getShopOrderById(shopOrder.orderId);
assert.strictEqual(orderAfterIssue?.status, 'completed', 'Reporting an issue must NOT change order status automatically');

// Resolve issue
const resolvedIssue = resolveOrderIssue(issue.issueId, {
  actionsTaken: 'Dispatched touch-up kit and replacement frame corner fitting',
  resolutionNotes: 'Customer satisfied with replacement kit and ₹500 store credit voucher',
  resolvedBy: 'owner@artisteviva.com',
});
assert.strictEqual(resolvedIssue?.status, 'resolved');
assert.strictEqual(resolvedIssue?.issueId, issue.issueId, 'Issue ID must remain the same record upon resolution');
assert.ok(resolvedIssue?.actionsTaken?.includes('touch-up kit'));
assert.ok(resolvedIssue?.resolutionNotes?.includes('store credit'));
console.log('   ✓ Issue reported, linked to Order ID, and resolved without modifying order status or creating duplicate');

// 7. Role-Based Access for Customer
console.log('7. Testing Customer-Specific Order Isolation...');
const meeraRecords = getCustomerOrders('meera.deshmukh@example.com');
assert.ok(meeraRecords.shopOrders.some((o) => o.orderId === shopOrder.orderId));
assert.ok(meeraRecords.issues.some((i) => i.issueId === issue.issueId));
// Make sure Meera cannot see Aarav's orders
assert.ok(!meeraRecords.customOrders.some((o) => o.orderId === customOrder.orderId), 'Customers must not access other customers orders');
console.log('   ✓ Role-based access verified: Customer accesses only their own orders and issues');

// 8. Stats & Reporting Validation
console.log('8. Testing Reporting Counters...');
const customStats = getCustomPortraitStats();
const shopStats = getShopStats();
assert.ok(customStats.totalInquiries > 0);
assert.ok(customStats.confirmedOrders > 0);
assert.ok(shopStats.totalOrders > 0);
console.log(`   ✓ Reporting stats validated: ${customStats.totalInquiries} inquiries, ${customStats.confirmedOrders} confirmed custom, ${shopStats.totalOrders} shop orders`);

console.log('--- ALL ORDER MANAGEMENT & ISSUE TESTS PASSED SUCCESSFULLY! ---');
