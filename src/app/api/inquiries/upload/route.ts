import { NextResponse } from 'next/server';
import { saveUploadedFile } from '@/lib/storage';
import { applyRateLimit } from '@/lib/rateLimit';
import { safeErrorMessage } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const rateLimited = applyRateLimit(req, {
    bucket: 'inquiries-upload',
    limit: 30,
    windowMs: 10 * 60 * 1000,
  });
  if (rateLimited) return rateLimited;

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const result = await saveUploadedFile(file, 'inquiries');
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, url: result.url });
  } catch (err: any) {
    return NextResponse.json(
      { error: safeErrorMessage(err, 'File upload failed') },
      { status: 500 }
    );
  }
}
