import { NextResponse } from 'next/server';
import { getContactSettings } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const settings = getContactSettings();
    return NextResponse.json(
      {
        success: true,
        settings: {
          contactEmail: settings.contactEmail,
          whatsappNumber: settings.whatsappNumber,
          defaultWhatsappMessage: settings.defaultWhatsappMessage,
          whatsappUrl: settings.whatsappUrl,
        },
      },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' } }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch contact settings' },
      { status: 500 }
    );
  }
}
