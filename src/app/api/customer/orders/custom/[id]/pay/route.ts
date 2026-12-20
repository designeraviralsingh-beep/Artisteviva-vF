import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST() {
  return NextResponse.json(
    { error: 'Manual bank/UPI payment submission is disabled. Please complete payment via Razorpay.' },
    { status: 400 }
  );
}
