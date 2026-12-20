import nodemailer from 'nodemailer';
import {
  type CustomerInquiry,
  type ContactSettings,
  getContactSettings,
  getMailSettings,
  createOwnerNotificationLog,
} from './db.ts';

export interface NotificationResult {
  email: {
    sent: boolean;
    status: 'sent' | 'skipped_no_config' | 'failed';
    provider?: string;
    error?: string;
  };
}

export interface OwnerEventPayload {
  eventType: string;
  title: string;
  referenceId?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  details: string;
  metadata?: Record<string, any>;
  linkPath?: string;
}

export interface OrderBillItem {
  title: string;
  subtitle?: string;
  artistName?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CustomerOrderBillPayload {
  orderType: 'shop_order' | 'custom_portrait' | 'project_request' | 'similar_piece';
  orderIds: string[];
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  items: OrderBillItem[];
  subtotal?: number;
  shippingCharges?: number;
  discountAmount?: number;
  totalAmount: number;
  paymentStatus: 'paid' | 'payment_submitted' | 'unpaid' | 'pending_quote';
  paymentMethod?: string;
  paymentId?: string;
  razorpayOrderId?: string;
  shippingAddress?: string;
  orderDate?: string;
  notes?: string;
}

export function getNotificationDiagnostics() {
  const mailCfg = getMailSettings();
  const hasResend = Boolean(mailCfg.resendApiKey);
  const hasSmtp = Boolean(mailCfg.smtpHost && mailCfg.smtpUser && mailCfg.smtpPass);

  let emailConfigured = false;
  let emailProvider = 'None (Unconfigured)';

  if (mailCfg.provider === 'resend') {
    emailConfigured = hasResend;
    emailProvider = hasResend ? 'Resend API' : 'None (Resend Key Missing)';
  } else if (mailCfg.provider === 'smtp') {
    emailConfigured = hasSmtp;
    emailProvider = hasSmtp ? `SMTP (${mailCfg.smtpHost})` : 'None (SMTP Credentials Incomplete)';
  } else {
    if (hasSmtp) {
      emailConfigured = true;
      emailProvider = `SMTP (${mailCfg.smtpHost})`;
    } else if (hasResend) {
      emailConfigured = true;
      emailProvider = 'Resend API';
    }
  }

  const missingEmailVars: string[] = [];
  if (!emailConfigured) {
    if (mailCfg.provider !== 'resend') {
      if (!mailCfg.smtpHost) missingEmailVars.push('SMTP Host');
      if (!mailCfg.smtpUser) missingEmailVars.push('SMTP Email / Username');
      if (!mailCfg.smtpPass) missingEmailVars.push('SMTP App Password');
    }
    if (mailCfg.provider === 'resend' || missingEmailVars.length > 0) {
      if (!mailCfg.resendApiKey) missingEmailVars.push('or RESEND_API_KEY');
    }
  }

  return {
    email: {
      configured: emailConfigured,
      provider: emailProvider,
      missingVars: missingEmailVars,
      sendCustomerBills: mailCfg.sendCustomerBills,
    },
  };
}

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

async function dispatchRawEmail(params: {
  toEmail: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}): Promise<NotificationResult> {
  const result: NotificationResult = {
    email: { sent: false, status: 'skipped_no_config' },
  };

  const mailCfg = getMailSettings();
  const hasResend = Boolean(mailCfg.resendApiKey);
  const hasSmtp = Boolean(mailCfg.smtpHost && mailCfg.smtpUser && mailCfg.smtpPass);

  const useResend =
    mailCfg.provider === 'resend'
      ? hasResend
      : mailCfg.provider === 'smtp'
        ? false
        : !hasSmtp && hasResend;

  const useSmtp =
    mailCfg.provider === 'smtp'
      ? hasSmtp
      : mailCfg.provider === 'resend'
        ? false
        : hasSmtp;

  if (useResend) {
    try {
      const fromEmail = mailCfg.resendFrom || 'Artiste Viva <notifications@artisteviva.com>';
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${mailCfg.resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [params.toEmail],
          reply_to: params.replyTo || undefined,
          subject: params.subject,
          text: params.text,
          html: params.html,
        }),
      });

      if (resendRes.ok) {
        result.email = { sent: true, status: 'sent', provider: 'Resend' };
      } else {
        const errJson = await resendRes.json().catch(() => ({}));
        result.email = {
          sent: false,
          status: 'failed',
          provider: 'Resend',
          error: errJson.message || `Resend API returned HTTP ${resendRes.status}`,
        };
      }
    } catch (err: any) {
      result.email = {
        sent: false,
        status: 'failed',
        provider: 'Resend',
        error: err.message || 'Resend dispatch failed',
      };
    }
  } else if (useSmtp) {
    try {
      const transporter = nodemailer.createTransport({
        host: mailCfg.smtpHost,
        port: Number(mailCfg.smtpPort) || 587,
        secure: Boolean(mailCfg.smtpSecure),
        auth: {
          user: mailCfg.smtpUser,
          pass: mailCfg.smtpPass,
        },
      });

      const fromEmail = mailCfg.smtpFrom || `"Artiste Viva" <${mailCfg.smtpUser}>`;

      await transporter.sendMail({
        from: fromEmail,
        to: params.toEmail,
        replyTo: params.replyTo || undefined,
        subject: params.subject,
        text: params.text,
        html: params.html,
      });

      result.email = { sent: true, status: 'sent', provider: `SMTP (${mailCfg.smtpHost})` };
    } catch (err: any) {
      result.email = {
        sent: false,
        status: 'failed',
        provider: 'SMTP',
        error: err.message || 'SMTP dispatch failed',
      };
    }
  } else {
    result.email = {
      sent: false,
      status: 'skipped_no_config',
      error: 'Email skipped: Connect your SMTP / Gmail App Password or Resend API key in Owner Portal -> Contact & Mail Settings.',
    };
  }

  return result;
}

async function dispatchEmailToOwner(params: {
  toEmail: string;
  subject: string;
  text: string;
  html: string;
  eventType: string;
  referenceId?: string;
  title: string;
  payload?: any;
  replyTo?: string;
}): Promise<NotificationResult> {
  const result = await dispatchRawEmail({
    toEmail: params.toEmail,
    subject: params.subject,
    text: params.text,
    html: params.html,
    replyTo: params.replyTo,
  });

  try {
    createOwnerNotificationLog({
      eventType: params.eventType,
      referenceId: params.referenceId,
      title: params.title,
      recipientEmail: params.toEmail,
      status: result.email.status,
      provider: result.email.provider,
      error: result.email.error,
      payload: params.payload,
    });
  } catch {
    // Non-blocking audit logging
  }

  return result;
}

export async function sendTestEmail(recipientEmail: string): Promise<NotificationResult> {
  const settings = getContactSettings();
  const cleanRecipient = recipientEmail.trim();
  const timestamp = new Date().toLocaleString('en-IN');

  const text = [
    'Artiste Viva — Direct Mail Connection Verified',
    '',
    'Your direct mail configuration is connected and working.',
    'Customer order details, bills/receipts, and owner alerts will dispatch automatically through this mail connection.',
    '',
    `Recipient: ${cleanRecipient}`,
    `Support Contact Email: ${settings.contactEmail}`,
    `Timestamp: ${timestamp}`,
  ].join('\n');

  const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAF8F2; color: #171717; padding: 24px; }
    .card { background-color: #FFFFFF; border: 1px solid #E8E1D4; border-top: 3px solid #B99A5B; border-radius: 4px; padding: 24px; max-width: 580px; margin: 0 auto; }
    h2 { font-family: Georgia, serif; color: #171717; margin: 8px 0 12px; }
    .badge { display: inline-block; padding: 4px 10px; background: rgba(16, 185, 129, 0.12); border: 1px solid #10B981; color: #065F46; font-size: 11px; text-transform: uppercase; font-weight: bold; border-radius: 2px; }
    p { font-size: 13px; color: #4A463E; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">Mail Connection Active</span>
    <h2>Artiste Viva Email Test Successful</h2>
    <p>This test confirms that your direct mail settings (SMTP / Resend) are connected properly.</p>
    <p>Customer order details, itemized bills/receipts, and owner portal alerts will be delivered automatically whenever orders are placed.</p>
    <p style="font-size: 12px; color: #6F6A60; margin-top: 18px;">Sent to ${escapeHtml(cleanRecipient)} on ${escapeHtml(timestamp)}</p>
  </div>
</body>
</html>
`.trim();

  return dispatchEmailToOwner({
    toEmail: cleanRecipient,
    subject: '[Artiste Viva] Test Email — Direct Mail Connection Verified',
    text,
    html,
    eventType: 'Mail Connection Test',
    title: `Test Email to ${cleanRecipient}`,
    replyTo: settings.contactEmail,
  });
}

function formatInr(amount: number): string {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}

export async function sendCustomerOrderBillEmail(
  bill: CustomerOrderBillPayload
): Promise<NotificationResult> {
  const mailCfg = getMailSettings();
  if (!mailCfg.sendCustomerBills) {
    return {
      email: {
        sent: false,
        status: 'skipped_no_config',
        error: 'Customer bill emails are disabled in Mail Settings.',
      },
    };
  }

  const recipient = (bill.customerEmail || '').trim();
  if (!recipient || !recipient.includes('@')) {
    return { email: { sent: false, status: 'failed', error: 'Invalid customer email address' } };
  }

  const contactSettings = getContactSettings();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const orderRef = bill.orderIds.join(', ') || 'AV-ORDER';
  const billDate = new Date(bill.orderDate || Date.now()).toLocaleString('en-IN');

  const statusMeta: Record<
    CustomerOrderBillPayload['paymentStatus'],
    { label: string; bg: string; color: string; border: string }
  > = {
    paid: { label: 'PAID & VERIFIED', bg: '#ECFDF5', color: '#065F46', border: '#10B981' },
    payment_submitted: {
      label: 'PAYMENT RECEIVED (UNDER VERIFICATION)',
      bg: '#EFF6FF',
      color: '#1E40AF',
      border: '#3B82F6',
    },
    unpaid: {
      label: 'ORDER PLACED — PAYMENT PENDING',
      bg: '#FFFBEB',
      color: '#92400E',
      border: '#F59E0B',
    },
    pending_quote: {
      label: 'ORDER REQUEST RECEIVED — ESTIMATE',
      bg: '#FAF8F2',
      color: '#8C6D2B',
      border: '#B99A5B',
    },
  };
  const statusInfo = statusMeta[bill.paymentStatus] || statusMeta.unpaid;

  const computedSubtotal =
    typeof bill.subtotal === 'number'
      ? bill.subtotal
      : bill.items.reduce(
          (sum, item) => sum + Number(item.lineTotal || item.unitPrice * item.quantity || 0),
          0
        );
  const shipping = Number(bill.shippingCharges || 0);
  const discount = Number(bill.discountAmount || 0);
  const grandTotal = Number(bill.totalAmount || computedSubtotal + shipping - discount);

  const typeLabel =
    bill.orderType === 'shop_order'
      ? 'Original Art Shop Order'
      : bill.orderType === 'custom_portrait'
        ? 'Custom Portrait Commission'
        : bill.orderType === 'project_request'
          ? 'Custom Art Project Request'
          : 'Made-to-Order Piece Request';

  const subjectPrefix =
    bill.paymentStatus === 'paid' || bill.paymentStatus === 'payment_submitted'
      ? 'Payment Receipt & Bill'
      : 'Order Placed Details & Bill';
  const emailSubject = `[Artiste Viva] ${subjectPrefix} [${orderRef}]`;

  const textLines = [
    `ARTISTE VIVA — ${subjectPrefix.toUpperCase()}`,
    '================================================',
    `Order Reference: ${orderRef}`,
    `Order Type: ${typeLabel}`,
    `Date: ${billDate}`,
    `Payment Status: ${statusInfo.label}`,
    bill.paymentMethod ? `Payment Method: ${bill.paymentMethod}` : '',
    bill.paymentId ? `Payment / Transaction ID: ${bill.paymentId}` : '',
    '',
    'Customer Details:',
    `Name: ${bill.customerName}`,
    `Email: ${recipient}`,
    bill.customerPhone ? `Phone: ${bill.customerPhone}` : '',
    bill.shippingAddress ? `Shipping Address: ${bill.shippingAddress}` : '',
    '',
    'Order Items:',
    ...bill.items.map(
      (item, idx) =>
        `${idx + 1}. ${item.title}${item.artistName ? ` (by ${item.artistName})` : ''} — Qty ${item.quantity} x ${formatInr(item.unitPrice)} = ${formatInr(item.lineTotal)}`
    ),
    '',
    `Subtotal: ${formatInr(computedSubtotal)}`,
    shipping > 0 ? `Shipping & Packaging: ${formatInr(shipping)}` : 'Shipping & Packaging: Complimentary',
    discount > 0 ? `Discount: -${formatInr(discount)}` : '',
    `TOTAL BILL AMOUNT: ${formatInr(grandTotal)}`,
    bill.notes ? `\nNotes:\n${bill.notes}` : '',
    '',
    `Track your orders: ${baseUrl}/profile`,
    `Support Email: ${contactSettings.contactEmail} | WhatsApp: ${contactSettings.whatsappNumber}`,
  ].filter(Boolean);

  const itemRowsHtml = bill.items
    .map(
      (item, idx) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #E8E1D4;font-size:13px;color:#171717;">
          <strong>${idx + 1}. ${escapeHtml(item.title)}</strong>
          ${item.subtitle ? `<div style="font-size:11px;color:#6F6A60;margin-top:2px;">${escapeHtml(item.subtitle)}</div>` : ''}
          ${item.artistName ? `<div style="font-size:11px;color:#8C6D2B;margin-top:2px;">Artist: ${escapeHtml(item.artistName)}</div>` : ''}
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #E8E1D4;font-size:13px;text-align:center;color:#171717;">${item.quantity}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #E8E1D4;font-size:13px;text-align:right;color:#6F6A60;">${escapeHtml(formatInr(item.unitPrice))}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #E8E1D4;font-size:13px;text-align:right;font-weight:bold;color:#171717;">${escapeHtml(formatInr(item.lineTotal))}</td>
      </tr>`
    )
    .join('');

  const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAF8F2; color: #171717; margin: 0; padding: 24px; }
    .container { background-color: #FFFFFF; border: 1px solid #E8E1D4; border-top: 4px solid #B99A5B; border-radius: 4px; max-width: 640px; margin: 0 auto; padding: 28px; }
    .brand { font-family: Georgia, serif; font-size: 20px; letter-spacing: 2px; color: #171717; text-transform: uppercase; margin: 0; }
    .sub-brand { font-size: 11px; color: #8C6D2B; letter-spacing: 1.5px; text-transform: uppercase; margin-top: 4px; }
    .status-pill { display: inline-block; padding: 4px 10px; font-size: 11px; font-weight: bold; letter-spacing: 0.5px; border-radius: 2px; margin-top: 14px; }
    .meta-box { background: #FAF8F2; border: 1px solid #E8E1D4; border-radius: 3px; padding: 14px; margin: 18px 0; font-size: 12px; color: #4A463E; line-height: 1.65; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    th { text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #6F6A60; padding: 8px; border-bottom: 2px solid #E8E1D4; background: #FAF8F2; }
    .btn { display: inline-block; background: #171717; color: #FFFFFF !important; padding: 10px 20px; font-size: 12px; font-weight: bold; text-decoration: none; border-radius: 2px; margin-top: 20px; text-transform: uppercase; letter-spacing: 0.8px; }
    .footer { margin-top: 24px; padding-top: 14px; border-top: 1px solid #E8E1D4; font-size: 11px; color: #6F6A60; line-height: 1.5; }
  </style>
</head>
<body>
  <div class="container">
    <p class="brand">Artiste Viva</p>
    <p class="sub-brand">${escapeHtml(subjectPrefix)} • ${escapeHtml(typeLabel)}</p>

    <div class="status-pill" style="background:${statusInfo.bg};color:${statusInfo.color};border:1px solid ${statusInfo.border};">
      ${escapeHtml(statusInfo.label)}
    </div>

    <div class="meta-box">
      <div><strong>Order ID / Bill No:</strong> ${escapeHtml(orderRef)}</div>
      <div><strong>Order Date:</strong> ${escapeHtml(billDate)}</div>
      <div><strong>Billed To:</strong> ${escapeHtml(bill.customerName)} (${escapeHtml(recipient)})</div>
      ${bill.customerPhone ? `<div><strong>Phone:</strong> ${escapeHtml(bill.customerPhone)}</div>` : ''}
      ${bill.paymentMethod ? `<div><strong>Payment Method:</strong> ${escapeHtml(bill.paymentMethod)}</div>` : ''}
      ${bill.paymentId ? `<div><strong>Transaction / Payment ID:</strong> ${escapeHtml(bill.paymentId)}</div>` : ''}
      ${bill.razorpayOrderId ? `<div><strong>Gateway Order ID:</strong> ${escapeHtml(bill.razorpayOrderId)}</div>` : ''}
      ${bill.shippingAddress ? `<div><strong>Shipping Address:</strong> ${escapeHtml(bill.shippingAddress)}</div>` : ''}
    </div>

    <table>
      <thead>
        <tr>
          <th>Item Description</th>
          <th style="text-align:center;">Qty</th>
          <th style="text-align:right;">Rate</th>
          <th style="text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemRowsHtml}
      </tbody>
    </table>

    <table style="margin-top:14px;">
      <tbody>
        <tr>
          <td style="padding:4px 8px;font-size:13px;color:#6F6A60;text-align:right;">Subtotal:</td>
          <td style="padding:4px 8px;font-size:13px;color:#171717;text-align:right;width:120px;">${escapeHtml(formatInr(computedSubtotal))}</td>
        </tr>
        <tr>
          <td style="padding:4px 8px;font-size:13px;color:#6F6A60;text-align:right;">Shipping &amp; Packaging:</td>
          <td style="padding:4px 8px;font-size:13px;color:#171717;text-align:right;width:120px;">${shipping > 0 ? escapeHtml(formatInr(shipping)) : 'Complimentary'}</td>
        </tr>
        ${
          discount > 0
            ? `<tr>
          <td style="padding:4px 8px;font-size:13px;color:#065F46;text-align:right;">Discount:</td>
          <td style="padding:4px 8px;font-size:13px;color:#065F46;text-align:right;width:120px;">-${escapeHtml(formatInr(discount))}</td>
        </tr>`
            : ''
        }
        <tr>
          <td style="padding:10px 8px;font-size:16px;font-weight:bold;color:#171717;text-align:right;border-top:2px solid #E8E1D4;">Total Bill:</td>
          <td style="padding:10px 8px;font-size:16px;font-weight:bold;color:#8C6D2B;text-align:right;width:120px;border-top:2px solid #E8E1D4;">${escapeHtml(formatInr(grandTotal))}</td>
        </tr>
      </tbody>
    </table>

    ${bill.notes ? `<div class="meta-box" style="margin-top:14px;"><strong>Notes:</strong><br/>${escapeHtml(bill.notes)}</div>` : ''}

    <a href="${escapeHtml(`${baseUrl}/profile`)}" class="btn">View Order &amp; Status</a>

    <div class="footer">
      Thank you for collecting authentic handmade art with Artiste Viva.<br/>
      Need help? Reply to this email or reach us at <strong>${escapeHtml(contactSettings.contactEmail)}</strong> / WhatsApp <strong>${escapeHtml(contactSettings.whatsappNumber)}</strong>.
    </div>
  </div>
</body>
</html>
`.trim();

  return dispatchEmailToOwner({
    toEmail: recipient,
    subject: emailSubject,
    text: textLines.join('\n'),
    html: emailHtml,
    eventType: 'Customer Order Bill',
    referenceId: orderRef,
    title: `${subjectPrefix} (${orderRef}) to ${recipient}`,
    replyTo: contactSettings.contactEmail,
    payload: {
      orderType: bill.orderType,
      totalAmount: grandTotal,
      paymentStatus: bill.paymentStatus,
      paymentId: bill.paymentId,
    },
  });
}

export async function sendOwnerEventNotification(
  event: OwnerEventPayload,
  settingsOverride?: ContactSettings
): Promise<NotificationResult> {
  const settings = settingsOverride || getContactSettings();
  const toEmail =
    process.env.OWNER_NOTIFICATION_EMAIL ||
    settings.contactEmail ||
    process.env.CONTACT_EMAIL ||
    'contact@artisteviva.com';

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const adminLink = `${baseUrl}${event.linkPath || '/admin/artists'}`;
  const refBadge = event.referenceId ? ` [${event.referenceId}]` : '';
  const emailSubject = `[Artiste Viva Owner Alert]${refBadge} ${event.title}`;

  const emailText = [
    `Artiste Viva Activity Notification: ${event.title}`,
    `Event: ${event.eventType}`,
    event.referenceId ? `Reference ID: ${event.referenceId}` : '',
    event.customerName ? `Patron / Artist: ${event.customerName}` : '',
    event.customerEmail ? `Email: ${event.customerEmail}` : '',
    event.customerPhone ? `Phone: ${event.customerPhone}` : '',
    `Timestamp: ${new Date().toLocaleString('en-IN')}`,
    '',
    'Details:',
    event.details,
    event.metadata ? `\nStructured Details:\n${JSON.stringify(event.metadata, null, 2)}` : '',
    '',
    `Open Owner Portal:\n${adminLink}`,
  ]
    .filter(Boolean)
    .join('\n');

  const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAF8F2; color: #171717; padding: 24px; }
    .card { background-color: #FFFFFF; border: 1px solid #E8E1D4; border-top: 3px solid #B99A5B; border-radius: 4px; padding: 24px; max-width: 620px; margin: 0 auto; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    h2 { font-family: Georgia, serif; color: #171717; margin-top: 8px; }
    .badge { display: inline-block; padding: 3px 8px; background: rgba(185, 154, 91, 0.15); border: 1px solid #B99A5B; color: #8C6D2B; font-size: 11px; text-transform: uppercase; font-weight: bold; border-radius: 2px; }
    .detail { margin-bottom: 8px; font-size: 13px; color: #6F6A60; }
    .detail strong { color: #171717; }
    .msg-box { background: #FAF8F2; border: 1px solid #E8E1D4; padding: 14px; border-radius: 3px; font-size: 13px; color: #171717; margin-top: 14px; white-space: pre-wrap; }
    .btn { display: inline-block; background: #B99A5B; color: #171717; padding: 10px 20px; font-size: 12px; font-weight: bold; text-decoration: none; border-radius: 2px; margin-top: 20px; text-transform: uppercase; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">${escapeHtml(event.eventType)}</span>
    <h2>${escapeHtml(event.title)}</h2>
    ${event.referenceId ? `<div class="detail"><strong>Reference:</strong> ${escapeHtml(event.referenceId)}</div>` : ''}
    ${event.customerName ? `<div class="detail"><strong>Name:</strong> ${escapeHtml(event.customerName)}</div>` : ''}
    ${event.customerEmail ? `<div class="detail"><strong>Email:</strong> ${escapeHtml(event.customerEmail)}</div>` : ''}
    ${event.customerPhone ? `<div class="detail"><strong>Phone:</strong> ${escapeHtml(event.customerPhone)}</div>` : ''}
    <div class="detail"><strong>Date:</strong> ${escapeHtml(new Date().toLocaleString('en-IN'))}</div>
    <div class="msg-box">${escapeHtml(event.details)}</div>
    <a href="${escapeHtml(adminLink)}" class="btn">Manage in Owner Portal</a>
  </div>
</body>
</html>
`.trim();

  return dispatchEmailToOwner({
    toEmail,
    subject: emailSubject,
    text: emailText,
    html: emailHtml,
    eventType: event.eventType,
    referenceId: event.referenceId,
    title: event.title,
    replyTo: event.customerEmail || undefined,
    payload: {
      customerName: event.customerName,
      customerEmail: event.customerEmail,
      metadata: event.metadata,
    },
  });
}

export async function sendInquiryNotifications(
  inquiry: CustomerInquiry,
  settings: ContactSettings
): Promise<NotificationResult> {
  const toEmail =
    process.env.OWNER_NOTIFICATION_EMAIL ||
    settings.contactEmail ||
    process.env.CONTACT_EMAIL ||
    'contact@artisteviva.com';

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const ticketRef = `#${inquiry.id}`;
  const emailSubject = `[Artiste Viva] ${ticketRef} New ${inquiry.inquiryType.toUpperCase()} Inquiry from ${inquiry.name}`;
  const emailText = `
New inquiry received on Artiste Viva!

Ticket / Reference ID: ${ticketRef}
Source Page: ${inquiry.sourcePage}
Inquiry Type: ${inquiry.inquiryType}
Date: ${new Date(inquiry.createdAt).toLocaleString('en-IN')}

Customer / Artist Details:
- Name: ${inquiry.name}
- Email: ${inquiry.email}
- Phone/WhatsApp: ${inquiry.phone || 'Not provided'}

Message / Specifications:
${inquiry.message}

${inquiry.metadata ? `Additional Details:\n${JSON.stringify(inquiry.metadata, null, 2)}` : ''}

Log in to the Owner Console to review and manage this inquiry:
${baseUrl}/admin/artists
`.trim();

  const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAF8F2; color: #171717; padding: 24px; }
    .card { background-color: #FFFFFF; border: 1px solid #E8E1D4; border-top: 3px solid #B99A5B; border-radius: 4px; padding: 24px; max-width: 600px; margin: 0 auto; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    h2 { font-family: Georgia, serif; color: #171717; margin-top: 0; }
    .badge { display: inline-block; padding: 3px 8px; background: rgba(185, 154, 91, 0.15); border: 1px solid #B99A5B; color: #8C6D2B; font-size: 11px; text-transform: uppercase; font-weight: bold; border-radius: 2px; }
    .detail { margin-bottom: 12px; font-size: 13px; color: #6F6A60; }
    .detail strong { color: #171717; }
    .msg-box { background: #FAF8F2; border: 1px solid #E8E1D4; padding: 14px; border-radius: 3px; font-size: 13px; color: #171717; margin-top: 14px; white-space: pre-wrap; }
    .btn { display: inline-block; background: #B99A5B; color: #171717; padding: 10px 20px; font-size: 12px; font-weight: bold; text-decoration: none; border-radius: 2px; margin-top: 20px; text-transform: uppercase; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">${escapeHtml(inquiry.inquiryType)} • ${escapeHtml(ticketRef)}</span>
    <h2>New Inquiry ${escapeHtml(ticketRef)}</h2>
    <div class="detail"><strong>From:</strong> ${escapeHtml(inquiry.name)} (${escapeHtml(inquiry.email)})</div>
    <div class="detail"><strong>Phone / WhatsApp:</strong> ${escapeHtml(inquiry.phone || 'Not provided')}</div>
    <div class="detail"><strong>Source Page:</strong> ${escapeHtml(inquiry.sourcePage)}</div>
    <div class="detail"><strong>Date:</strong> ${escapeHtml(new Date(inquiry.createdAt).toLocaleString('en-IN'))}</div>
    
    <div class="msg-box">${escapeHtml(inquiry.message)}</div>

    <a href="${escapeHtml(`${baseUrl}/admin/artists`)}" class="btn">View in Owner Admin Console</a>
  </div>
</body>
</html>
`.trim();

  return dispatchEmailToOwner({
    toEmail,
    subject: emailSubject,
    text: emailText,
    html: emailHtml,
    eventType: inquiry.inquiryType || 'inquiry',
    referenceId: ticketRef,
    title: `New ${inquiry.inquiryType} from ${inquiry.name}`,
    replyTo: inquiry.email || undefined,
    payload: {
      email: inquiry.email,
      sourcePage: inquiry.sourcePage,
    },
  });
}
