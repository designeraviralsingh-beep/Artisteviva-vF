import { NextResponse } from 'next/server';
import { getCustomerOrders } from '@/lib/db';
import { getCustomerSession, getOwnerSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const emailParam = (searchParams.get('email') || '').trim().toLowerCase();

    const [customerSession, ownerSession] = await Promise.all([
      getCustomerSession(),
      getOwnerSession(),
    ]);

    if (!customerSession.isAuthenticated && !ownerSession.isAuthenticated) {
      return NextResponse.json(
        {
          error: 'Authentication required. Please sign in with your password to view your orders.',
          requiresAuth: true,
          customerEmail: '',
          customOrders: [],
          shopOrders: [],
          issues: [],
          projectRequests: [],
          similarPieceRequests: [],
        },
        { status: 401 }
      );
    }

    if (customerSession.isAuthenticated && customerSession.user) {
      const signedInEmail = customerSession.user.email.trim().toLowerCase();
      if (emailParam && emailParam !== signedInEmail && !ownerSession.isAuthenticated) {
        return NextResponse.json(
          {
            error: 'Access denied. You can only view orders belonging to your signed-in account.',
          },
          { status: 403 }
        );
      }
      const data = getCustomerOrders(signedInEmail);
      return NextResponse.json(data);
    }

    // Owner fallback
    if (!emailParam) {
      return NextResponse.json({
        customerEmail: '',
        customOrders: [],
        shopOrders: [],
        issues: [],
        projectRequests: [],
        similarPieceRequests: [],
      });
    }

    const data = getCustomerOrders(emailParam);
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to fetch customer orders' },
      { status: 500 }
    );
  }
}
