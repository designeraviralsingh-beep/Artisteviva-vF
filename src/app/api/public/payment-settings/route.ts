import { NextResponse } from 'next/server';
import { getPublicPaymentSettings } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const settings = getPublicPaymentSettings();
    return NextResponse.json(
      {
        success: true,
        settings,
      },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0' } }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to retrieve payment settings' },
      { status: 500 }
    );
  }
}
