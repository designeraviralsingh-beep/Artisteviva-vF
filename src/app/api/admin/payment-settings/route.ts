import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getPaymentSettings, updatePaymentSettings } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner access required.' }, { status: 401 });
  }

  try {
    const settings = getPaymentSettings();
    return NextResponse.json({
      success: true,
      settings,
    });
  } catch (err: any) {
    return NextResponse.json({ error: 'Failed to retrieve payment settings' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner access required.' }, { status: 401 });
  }

  try {
    const body = await req.json();

    // Validations
    if (body.razorpayEnabled) {
      if (!body.razorpayKeyId || typeof body.razorpayKeyId !== 'string' || !body.razorpayKeyId.trim()) {
        return NextResponse.json(
          { error: 'Razorpay Key ID is required when online gateway is enabled.' },
          { status: 400 }
        );
      }
    }

    const updated = updatePaymentSettings({
      razorpayEnabled: body.razorpayEnabled !== undefined ? Boolean(body.razorpayEnabled) : undefined,
      razorpayKeyId: body.razorpayKeyId ? body.razorpayKeyId.trim() : undefined,
      razorpayKeySecret: body.razorpayKeySecret ? body.razorpayKeySecret.trim() : undefined,
      currency: body.currency ? body.currency.trim().toUpperCase() : undefined,
      upiEnabled: body.upiEnabled !== undefined ? Boolean(body.upiEnabled) : undefined,
      cardsEnabled: body.cardsEnabled !== undefined ? Boolean(body.cardsEnabled) : undefined,
      netbankingEnabled: body.netbankingEnabled !== undefined ? Boolean(body.netbankingEnabled) : undefined,
      bankTransferEnabled: false,
      codEnabled: false,
      depositPercentage: body.depositPercentage !== undefined ? Number(body.depositPercentage) : undefined,
      escrowBadgeEnabled: body.escrowBadgeEnabled !== undefined ? Boolean(body.escrowBadgeEnabled) : undefined,
    });

    return NextResponse.json({
      success: true,
      settings: updated,
      message: 'Razorpay payment settings updated successfully! Changes are live across all checkout touchpoints.',
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to update payment settings' },
      { status: 500 }
    );
  }
}
