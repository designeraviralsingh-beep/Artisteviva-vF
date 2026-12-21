import { NextResponse } from 'next/server';
import { createApplication } from '@/lib/db';
import { sendOwnerEventNotification } from '@/lib/notifications';
import { applyRateLimit } from '@/lib/rateLimit';
import {
  safeErrorMessage,
  sanitizeEmail,
  sanitizePhone,
  sanitizePlainText,
  sanitizeSafeUrl,
  sanitizeUrlArray,
} from '@/lib/security';

export async function POST(req: Request) {
  const rateLimited = applyRateLimit(req, {
    bucket: 'applications-post',
    limit: 15,
    windowMs: 15 * 60 * 1000,
  });
  if (rateLimited) return rateLimited;

  try {
    const data = await req.json();

    const name = sanitizePlainText(data.name || data.fullName, 100);
    const email = sanitizeEmail(data.email);
    const phone = sanitizePhone(data.phone);
    const city = sanitizePlainText(data.city || data.location, 120);
    const rawPortfolio =
      data.portfolioLink ||
      data.portfolio_link ||
      data.instagram ||
      (Array.isArray(data.portfolioPhotos) && data.portfolioPhotos[0]) ||
      (Array.isArray(data.sampleImages) && data.sampleImages[0]) ||
      'https://instagram.com/artisteviva';
    const portfolioLink =
      sanitizeSafeUrl(rawPortfolio, { allowRelative: true }) || 'https://instagram.com/artisteviva';
    const about = sanitizePlainText(data.about || data.bio || data.description, 4000);

    if (!name || name.length < 2) {
      return NextResponse.json({ error: 'Full name is required' }, { status: 400 });
    }
    if (!email) {
      return NextResponse.json({ error: 'A valid email address is required' }, { status: 400 });
    }
    if (!phone) {
      return NextResponse.json({ error: 'Phone or WhatsApp number is required' }, { status: 400 });
    }
    if (!city) {
      return NextResponse.json({ error: 'City and state are required' }, { status: 400 });
    }
    if (!portfolioLink) {
      return NextResponse.json({ error: 'Instagram or portfolio link is required' }, { status: 400 });
    }
    if (!about) {
      return NextResponse.json({ error: 'Please share details about your artistic journey' }, { status: 400 });
    }

    const rawArtForms = Array.isArray(data.artForms)
      ? data.artForms
      : data.art_forms
      ? [data.art_forms]
      : [];
    const artForms = rawArtForms
      .slice(0, 20)
      .map((f: unknown) => sanitizePlainText(f, 80))
      .filter(Boolean);

    const sampleImages = sanitizeUrlArray(
      Array.isArray(data.sampleImages) ? data.sampleImages : data.sample_images,
      12
    );

    const applicationType =
      data.applicationType === 'shop_seller' || data.application_type === 'shop_seller'
        ? 'shop_seller'
        : 'portrait_artist';

    const rawFormData =
      (data.formData && typeof data.formData === 'object' ? data.formData : null) ||
      (data.form_data && typeof data.form_data === 'object' ? data.form_data : null);

    let normalizedFormData: Record<string, any> | null = rawFormData ? { ...rawFormData } : null;
    if (applicationType === 'portrait_artist') {
      const baseFd = normalizedFormData ? { ...normalizedFormData } : {};
      const rawSurfaces =
        (Array.isArray(baseFd.surfaces) && baseFd.surfaces.length > 0 ? baseFd.surfaces : null) ??
        baseFd.artworkSurfaces ??
        (Array.isArray(data.surfaces) && data.surfaces.length > 0 ? data.surfaces : null) ??
        data.artworkSurfaces;

      const parsedSurfaces: string[] = Array.isArray(rawSurfaces)
        ? rawSurfaces.map((s: unknown) => sanitizePlainText(s, 40)).filter(Boolean)
        : typeof rawSurfaces === 'string' && rawSurfaces.trim()
        ? rawSurfaces
            .split(',')
            .map((s: string) => sanitizePlainText(s, 40))
            .filter(Boolean)
        : [];

      if (parsedSurfaces.length > 0) {
        const uniqueSurfaces = Array.from(new Set(parsedSurfaces));
        baseFd.surfaces = uniqueSurfaces;
        baseFd.artworkSurfaces = uniqueSurfaces.join(', ');
      }
      normalizedFormData = Object.keys(baseFd).length > 0 ? baseFd : normalizedFormData;
    }

    const application = createApplication({
      name,
      email,
      phone,
      city,
      artForms,
      instagram: sanitizePlainText(data.instagram, 200),
      portfolioLink,
      experience: sanitizePlainText(data.experience, 200),
      about,
      sampleImages,
      applicationType,
      formData: normalizedFormData,
    });

    try {
      await sendOwnerEventNotification({
        eventType: 'New Artist Application',
        title: `New ${applicationType === 'shop_seller' ? 'Shop Artisan' : 'Portrait Artist'} Application: ${name}`,
        referenceId: application.id,
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        details: `City: ${city}\nPortfolio / Social: ${portfolioLink}\nBio: ${about}`,
        linkPath: '/admin/artists',
      });
    } catch {}

    return NextResponse.json(
      {
        success: true,
        id: application.id,
        message:
          'Your application has been received and is pending curator review. We will reach out to you directly once approved.',
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: safeErrorMessage(err, 'Failed to submit application') },
      { status: 500 }
    );
  }
}
