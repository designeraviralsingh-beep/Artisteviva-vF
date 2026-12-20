import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import {
  getContactSettings,
  getMaskedMailSettings,
  updateContactSettings,
  updateMailSettings,
} from '@/lib/db';
import { getNotificationDiagnostics, sendTestEmail } from '@/lib/notifications';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner access required.' }, { status: 401 });
  }

  try {
    const settings = getContactSettings();
    const diagnostics = getNotificationDiagnostics();
    const mailSettings = getMaskedMailSettings();

    return NextResponse.json({
      success: true,
      settings,
      diagnostics,
      mailSettings,
    });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to retrieve settings' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner access required.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { contactEmail, whatsappNumber, defaultWhatsappMessage, mailSettings, mailOnly } = body;

    let updatedSettings = getContactSettings();

    if (!mailOnly) {
      if (!contactEmail || typeof contactEmail !== 'string') {
        return NextResponse.json({ error: 'Contact email is required.' }, { status: 400 });
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(contactEmail.trim())) {
        return NextResponse.json(
          { error: 'Please enter a valid email address (e.g. contact@artisteviva.com).' },
          { status: 400 }
        );
      }

      if (!whatsappNumber || typeof whatsappNumber !== 'string') {
        return NextResponse.json({ error: 'WhatsApp number is required.' }, { status: 400 });
      }
      const cleanDigits = whatsappNumber.replace(/[\s\-\(\)]/g, '');
      const phoneRegex = /^\+?[1-9]\d{6,14}$/;
      if (!phoneRegex.test(cleanDigits)) {
        return NextResponse.json(
          {
            error: 'Please enter a valid international phone number with country code (e.g. +91 98765 43210).',
          },
          { status: 400 }
        );
      }

      if (defaultWhatsappMessage && typeof defaultWhatsappMessage === 'string' && defaultWhatsappMessage.length > 500) {
        return NextResponse.json(
          { error: 'Default WhatsApp message must not exceed 500 characters.' },
          { status: 400 }
        );
      }

      updatedSettings = updateContactSettings({
        contactEmail: contactEmail.trim(),
        whatsappNumber: whatsappNumber.trim(),
        defaultWhatsappMessage: defaultWhatsappMessage ? defaultWhatsappMessage.trim() : '',
      });
    }

    let updatedMail = getMaskedMailSettings();
    if (mailSettings && typeof mailSettings === 'object') {
      updatedMail = updateMailSettings({
        provider: mailSettings.provider,
        smtpHost: typeof mailSettings.smtpHost === 'string' ? mailSettings.smtpHost : undefined,
        smtpPort: mailSettings.smtpPort !== undefined ? Number(mailSettings.smtpPort) : undefined,
        smtpSecure: typeof mailSettings.smtpSecure === 'boolean' ? mailSettings.smtpSecure : undefined,
        smtpUser: typeof mailSettings.smtpUser === 'string' ? mailSettings.smtpUser : undefined,
        smtpPass: typeof mailSettings.smtpPass === 'string' ? mailSettings.smtpPass : undefined,
        clearSmtpPass: Boolean(mailSettings.clearSmtpPass),
        smtpFrom: typeof mailSettings.smtpFrom === 'string' ? mailSettings.smtpFrom : undefined,
        resendApiKey: typeof mailSettings.resendApiKey === 'string' ? mailSettings.resendApiKey : undefined,
        clearResendApiKey: Boolean(mailSettings.clearResendApiKey),
        resendFrom: typeof mailSettings.resendFrom === 'string' ? mailSettings.resendFrom : undefined,
        sendCustomerBills:
          typeof mailSettings.sendCustomerBills === 'boolean' ? mailSettings.sendCustomerBills : undefined,
      });
    }

    return NextResponse.json({
      success: true,
      message: mailOnly ? 'Direct mail connection saved successfully.' : 'Contact settings updated successfully.',
      settings: updatedSettings,
      mailSettings: updatedMail,
      diagnostics: getNotificationDiagnostics(),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update settings.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner access required.' }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const settings = getContactSettings();
    const targetEmail =
      typeof body?.testEmail === 'string' && body.testEmail.trim()
        ? body.testEmail.trim()
        : settings.contactEmail;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(targetEmail)) {
      return NextResponse.json({ error: 'Please enter a valid recipient email for the test.' }, { status: 400 });
    }

    const res = await sendTestEmail(targetEmail);
    return NextResponse.json(
      {
        success: res.email.sent,
        message: res.email.sent
          ? `Test email dispatched via ${res.email.provider} to ${targetEmail}.`
          : res.email.error || 'Email delivery is not configured yet.',
        result: res,
        diagnostics: getNotificationDiagnostics(),
      },
      { status: res.email.sent ? 200 : 400 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to run test email.' },
      { status: 500 }
    );
  }
}
