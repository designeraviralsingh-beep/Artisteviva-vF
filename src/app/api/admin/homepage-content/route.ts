import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import { getHomepageContent, updateHomepageContent } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner access required.' }, { status: 401 });
  }

  try {
    const content = getHomepageContent();
    return NextResponse.json({ success: true, content });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch homepage content' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized. Owner access required.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const updated = updateHomepageContent(body);
    return NextResponse.json({ success: true, content: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update homepage content' }, { status: 500 });
  }
}
