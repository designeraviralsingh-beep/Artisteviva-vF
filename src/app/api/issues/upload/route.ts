import { NextResponse } from 'next/server';
import { getCustomerSession, getOwnerSession } from '@/lib/auth';
import { saveUploadedFile } from '@/lib/storage';
import { applyRateLimit } from '@/lib/rateLimit';
import { safeErrorMessage } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const rateLimited = applyRateLimit(req, {
    bucket: 'issues-upload',
    limit: 25,
    windowMs: 10 * 60 * 1000,
  });
  if (rateLimited) return rateLimited;

  try {
    const [customerSession, ownerSession] = await Promise.all([
      getCustomerSession(),
      getOwnerSession().catch(() => ({ isAuthenticated: false })),
    ]);
    if (!customerSession.isAuthenticated && !ownerSession.isAuthenticated) {
      return NextResponse.json(
        { error: 'Authentication required. Please sign in to upload evidence photos.' },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const result = await saveUploadedFile(file, 'evidence');
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, url: result.url });
  } catch (err: any) {
    return NextResponse.json(
      { error: safeErrorMessage(err, 'Evidence upload failed') },
      { status: 500 }
    );
  }
}
