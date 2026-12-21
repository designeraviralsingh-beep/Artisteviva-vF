import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import { MARKETPLACE_ARTISTS } from '../data/artistsMarketplaceData.js';
import { SHOP_ARTWORKS } from '../data/shopProductsData.js';

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  // On serverless environments (e.g. Vercel, AWS Lambda), the deployment directory
  // is mounted read-only. The only writable directory is os.tmpdir() (/tmp).
  const isServerless = Boolean(
    process.env.VERCEL ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.LAMBDA_TASK_ROOT ||
    process.env.NOW_REGION
  );

  let dbPath: string;

  if (isServerless) {
    const tmpDataDir = path.join(os.tmpdir(), 'artisteviva-data');
    if (!fs.existsSync(tmpDataDir)) {
      try {
        fs.mkdirSync(tmpDataDir, { recursive: true });
      } catch {}
    }

    const tmpDbPath = path.join(tmpDataDir, 'artisteviva.db');
    const bundledDbPath = path.join(process.cwd(), 'data', 'artisteviva.db');

    // If the database in /tmp doesn't exist yet, copy the pre-seeded bundled database
    if (!fs.existsSync(tmpDbPath)) {
      if (fs.existsSync(bundledDbPath)) {
        try {
          fs.copyFileSync(bundledDbPath, tmpDbPath);
          fs.chmodSync(tmpDbPath, 0o666);
        } catch (copyErr) {
          console.warn('Could not copy bundled db to /tmp, will initialize fresh:', copyErr);
        }
      }
    } else {
      try {
        fs.chmodSync(tmpDbPath, 0o666);
      } catch {}
    }
    dbPath = tmpDbPath;
  } else {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    dbPath = path.join(dataDir, 'artisteviva.db');
  }

  dbInstance = new DatabaseSync(dbPath);

  // Set WAL mode & busy timeout for faster and reliable concurrent operations
  try {
    dbInstance.exec('PRAGMA journal_mode = WAL;');
    dbInstance.exec('PRAGMA busy_timeout = 5000;');
  } catch {}

  // Initialize Schema
  initSchema(dbInstance);

  return dbInstance;
}

function initSchema(db: DatabaseSync) {
  // 1. Applications Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS artist_applications (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      art_forms TEXT NOT NULL,
      instagram TEXT,
      portfolio_link TEXT NOT NULL,
      experience TEXT,
      about TEXT NOT NULL,
      sample_images TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      rejection_reason TEXT,
      created_at TEXT NOT NULL,
      reviewed_at TEXT
    );
  `);

  // 2. Artist Profiles Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS artist_profiles (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      avatar TEXT NOT NULL,
      cover_image TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      badge TEXT,
      verified INTEGER NOT NULL DEFAULT 1,
      rating REAL NOT NULL DEFAULT 0,
      reviews_count INTEGER NOT NULL DEFAULT 0,
      starting_price INTEGER NOT NULL DEFAULT 1500,
      turnaround_days INTEGER NOT NULL DEFAULT 7,
      available_for_commissions INTEGER NOT NULL DEFAULT 1,
      accepts_commissions INTEGER NOT NULL DEFAULT 1,
      can_work_from_photos INTEGER NOT NULL DEFAULT 1,
      is_digital INTEGER NOT NULL DEFAULT 0,
      mediums TEXT NOT NULL,
      styles TEXT NOT NULL,
      portrait_types TEXT NOT NULL,
      best_for TEXT,
      bio TEXT NOT NULL,
      portfolio TEXT NOT NULL,
      social_links TEXT,
      status TEXT NOT NULL DEFAULT 'published',
      is_featured INTEGER NOT NULL DEFAULT 0,
      application_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 3. Admin Sessions Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );
  `);

  // 4. Contact Settings Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS contact_settings (
      id TEXT PRIMARY KEY,
      contact_email TEXT NOT NULL,
      whatsapp_number TEXT NOT NULL,
      default_whatsapp_message TEXT,
      updated_at TEXT NOT NULL
    );
  `);

  // Seed default contact settings if empty
  const settingsCount = db.prepare('SELECT COUNT(*) as count FROM contact_settings').get() as { count: number };
  if (settingsCount.count === 0) {
    const defaultEmail = process.env.CONTACT_EMAIL || 'contact@artisteviva.com';
    const defaultWhatsApp = process.env.WHATSAPP_NUMBER || '+91 98765 43210';
    const defaultMessage = 'Hello Artiste Viva, I would like to inquire about a custom handmade art commission.';
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO contact_settings (id, contact_email, whatsapp_number, default_whatsapp_message, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `).run('default', defaultEmail, defaultWhatsApp, defaultMessage, now);
  }

  // 4b. Payment Settings Table (Editable in Owner Portal)
  db.exec(`
    CREATE TABLE IF NOT EXISTS payment_settings (
      id TEXT PRIMARY KEY,
      razorpay_enabled INTEGER NOT NULL DEFAULT 1,
      razorpay_key_id TEXT,
      razorpay_key_secret TEXT,
      currency TEXT NOT NULL DEFAULT 'INR',
      upi_enabled INTEGER NOT NULL DEFAULT 1,
      upi_id TEXT,
      upi_qr_note TEXT,
      cards_enabled INTEGER NOT NULL DEFAULT 1,
      netbanking_enabled INTEGER NOT NULL DEFAULT 1,
      bank_transfer_enabled INTEGER NOT NULL DEFAULT 1,
      bank_account_name TEXT,
      bank_name TEXT,
      bank_account_number TEXT,
      bank_ifsc_code TEXT,
      bank_branch TEXT,
      cod_enabled INTEGER NOT NULL DEFAULT 1,
      cod_max_limit REAL NOT NULL DEFAULT 15000,
      cod_notes TEXT,
      deposit_percentage INTEGER NOT NULL DEFAULT 100,
      escrow_badge_enabled INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );
  `);

  // Seed default payment settings if empty
  const paymentSettingsCount = db.prepare('SELECT COUNT(*) as count FROM payment_settings').get() as { count: number };
  if (paymentSettingsCount.count === 0) {
    const defaultKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || 'rzp_test_ArtisteVivaKey2026';
    const defaultSecret = process.env.RAZORPAY_KEY_SECRET || 'art_viva_razorpay_secret_dev_2026';
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO payment_settings (
        id, razorpay_enabled, razorpay_key_id, razorpay_key_secret, currency,
        upi_enabled, upi_id, upi_qr_note, cards_enabled, netbanking_enabled,
        bank_transfer_enabled, bank_account_name, bank_name, bank_account_number, bank_ifsc_code, bank_branch,
        cod_enabled, cod_max_limit, cod_notes, deposit_percentage, escrow_badge_enabled, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'default', 1, defaultKeyId, defaultSecret, 'INR',
      1, 'artisteviva@okaxis', '', 1, 1,
      0, '', '', '', '', '',
      0, 0, '', 100, 1, now
    );
  }

  // 5. Customer Inquiries Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS customer_inquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      inquiry_type TEXT NOT NULL,
      message TEXT NOT NULL,
      source_page TEXT NOT NULL,
      metadata TEXT,
      status TEXT NOT NULL DEFAULT 'new',
      notification_status TEXT NOT NULL DEFAULT 'pending',
      notification_error TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 6. Customer Reviews Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS customer_reviews (
      id TEXT PRIMARY KEY,
      target_type TEXT NOT NULL,
      target_id TEXT,
      target_slug TEXT,
      target_title TEXT,
      author_name TEXT NOT NULL,
      author_location TEXT,
      rating INTEGER NOT NULL,
      review_text TEXT NOT NULL,
      photos TEXT,
      status TEXT NOT NULL DEFAULT 'published',
      created_at TEXT NOT NULL
    );
  `);

  // Safe migrations for artist_applications
  try {
    db.exec(`ALTER TABLE artist_applications ADD COLUMN application_type TEXT DEFAULT 'portrait_artist'`);
  } catch {}
  try {
    db.exec(`ALTER TABLE artist_applications ADD COLUMN form_data TEXT`);
  } catch {}

  // Safe migrations for artist_profiles
  try {
    db.exec(`ALTER TABLE artist_profiles ADD COLUMN waitlist_days INTEGER DEFAULT 0`);
  } catch {}
  try {
    db.exec(`ALTER TABLE artist_profiles ADD COLUMN card_photos TEXT`);
  } catch {}
  try {
    db.exec(`ALTER TABLE artist_profiles ADD COLUMN sizes_and_rates TEXT`);
  } catch {}
  try {
    db.exec(`ALTER TABLE artist_profiles ADD COLUMN artwork_surfaces TEXT`);
  } catch {}
  try {
    db.exec(`ALTER TABLE artist_profiles ADD COLUMN story TEXT`);
  } catch {}
  try {
    db.exec(`ALTER TABLE artist_profiles ADD COLUMN story_links TEXT`);
  } catch {}
  try {
    db.exec(`ALTER TABLE artist_profiles ADD COLUMN studio_image TEXT`);
  } catch {}
  try {
    db.exec(`ALTER TABLE customer_reviews ADD COLUMN show_on_homepage INTEGER DEFAULT 1`);
  } catch {}

  // 11. Shop Artisans Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS shop_artisans (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      avatar TEXT NOT NULL,
      cover_image TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      art_style_name TEXT NOT NULL,
      bio TEXT NOT NULL,
      portfolio_images TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'published',
      application_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 12. Shop Products Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS shop_products (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      artisan_id TEXT,
      artisan_name TEXT NOT NULL,
      art_style_name TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      formatted_price TEXT,
      images TEXT NOT NULL,
      medium TEXT NOT NULL,
      dimensions TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 1,
      is_out_of_stock INTEGER NOT NULL DEFAULT 0,
      accepts_made_to_order INTEGER NOT NULL DEFAULT 1,
      dispatch_days INTEGER NOT NULL DEFAULT 3,
      description TEXT NOT NULL,
      packaging_details TEXT,
      status TEXT NOT NULL DEFAULT 'published',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // Seed existing artists if table is empty
  const countRow = db.prepare('SELECT COUNT(*) as count FROM artist_profiles').get() as { count: number };
  if (countRow.count === 0) {
    seedInitialArtists(db);
  }

  // 7. Order Counters Table (Atomic Sequences)
  db.exec(`
    CREATE TABLE IF NOT EXISTS order_counters (
      prefix TEXT PRIMARY KEY,
      last_number INTEGER NOT NULL DEFAULT 0
    );
  `);

  // 8. Custom Portrait Orders Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS custom_portrait_orders (
      id TEXT PRIMARY KEY,
      order_id TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT,
      artist_id TEXT,
      artist_name TEXT NOT NULL,
      artist_slug TEXT,
      title TEXT NOT NULL,
      medium TEXT NOT NULL,
      size TEXT NOT NULL,
      subjects INTEGER NOT NULL DEFAULT 1,
      orientation TEXT,
      frame TEXT,
      description TEXT,
      reference_images TEXT,
      progress_preview_image TEXT,
      quoted_price INTEGER NOT NULL DEFAULT 0,
      approved_price INTEGER,
      approved_at TEXT,
      rejected_at TEXT,
      rejection_reason TEXT,
      payment_status TEXT NOT NULL DEFAULT 'unpaid',
      payment_amount INTEGER DEFAULT 0,
      payment_transaction_ref TEXT,
      payment_date TEXT,
      payment_confirmed_at TEXT,
      refund_status TEXT NOT NULL DEFAULT 'none',
      refund_amount INTEGER DEFAULT 0,
      refund_notes TEXT,
      status TEXT NOT NULL DEFAULT 'inquiry',
      final_outcome TEXT,
      failure_reason TEXT,
      failure_date TEXT,
      expected_completion_date TEXT,
      courier_name TEXT,
      tracking_id TEXT,
      dispatch_date TEXT,
      delivery_date TEXT,
      total_turnaround_days INTEGER,
      history TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 9. Shop Orders Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS shop_orders (
      id TEXT PRIMARY KEY,
      order_id TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT,
      shipping_address TEXT NOT NULL,
      city TEXT,
      state TEXT,
      pincode TEXT,
      product_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      product_slug TEXT,
      product_image TEXT,
      artist_name TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      item_price INTEGER NOT NULL,
      discount_amount INTEGER NOT NULL DEFAULT 0,
      shipping_charges INTEGER NOT NULL DEFAULT 0,
      total_amount INTEGER NOT NULL,
      payment_status TEXT NOT NULL DEFAULT 'paid',
      payment_method TEXT,
      payment_transaction_ref TEXT,
      payment_date TEXT,
      refund_status TEXT NOT NULL DEFAULT 'none',
      refund_amount INTEGER DEFAULT 0,
      refund_notes TEXT,
      status TEXT NOT NULL DEFAULT 'order_placed',
      courier_name TEXT,
      tracking_id TEXT,
      dispatch_date TEXT,
      delivery_date TEXT,
      delivery_duration_days INTEGER,
      failure_reason TEXT,
      failure_date TEXT,
      history TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 10. Order Issues Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS order_issues (
      id TEXT PRIMARY KEY,
      issue_id TEXT UNIQUE NOT NULL,
      order_id TEXT NOT NULL,
      order_type TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      evidence_images TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      actions_taken TEXT,
      resolution_notes TEXT,
      resolved_at TEXT,
      resolved_by TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 11. Site & Homepage Content Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_content (
      id TEXT PRIMARY KEY,
      content TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 12. Project Requests Table ("Let Us Find Your Artist")
  db.exec(`
    CREATE TABLE IF NOT EXISTS project_requests (
      id TEXT PRIMARY KEY,
      request_id TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      artwork_type TEXT NOT NULL,
      artwork_type_other TEXT,
      description TEXT NOT NULL,
      preferred_size TEXT NOT NULL,
      artwork_surface TEXT NOT NULL,
      artwork_surface_other TEXT,
      reference_images TEXT,
      budget_min INTEGER NOT NULL DEFAULT 2000,
      budget_max INTEGER NOT NULL DEFAULT 2000,
      required_completion_date TEXT NOT NULL,
      additional_instructions TEXT,
      disclaimer_accepted INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'new',
      rejection_reason TEXT,
      artist_name TEXT,
      artist_profile_link TEXT,
      artist_portfolio_link TEXT,
      quoted_price INTEGER,
      artwork_final_size TEXT,
      estimated_delivery_time TEXT,
      payment_method TEXT,
      shipping_partner TEXT,
      tracking_id TEXT,
      tracking_url TEXT,
      review_rating INTEGER,
      review_comment TEXT,
      reviewed_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // Seed initial orders if empty
  seedInitialOrdersIfEmpty(db);

  // Seed shop artisans and products if empty
  seedInitialShopData(db);

  // Seed initial project requests ("Let Us Find Your Artist") if empty
  seedInitialProjectRequestsIfEmpty(db);

  // Safe backfill for artist_profiles (sizes_and_rates, card_photos)
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN proposals TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN selected_proposal_id TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN payment_status TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN history TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN progress_preview_image TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN progress_notes TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_reviews ADD COLUMN show_on_page INTEGER DEFAULT 1');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN workflow_status TEXT DEFAULT "new"');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN quote_price INTEGER');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN artist_name TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN progress_preview_image TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE shop_products ADD COLUMN accepts_made_to_order INTEGER NOT NULL DEFAULT 1');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN courier_name TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN tracking_id TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN history TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE artist_profiles ADD COLUMN accepts_commissions INTEGER NOT NULL DEFAULT 1');
  } catch {}
  try {
    db.exec('ALTER TABLE custom_portrait_orders ADD COLUMN shipping_name TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE custom_portrait_orders ADD COLUMN shipping_phone TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE custom_portrait_orders ADD COLUMN shipping_address TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE custom_portrait_orders ADD COLUMN shipping_city TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE custom_portrait_orders ADD COLUMN shipping_state TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE custom_portrait_orders ADD COLUMN shipping_pincode TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE custom_portrait_orders ADD COLUMN payment_method TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE custom_portrait_orders ADD COLUMN razorpay_order_id TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE custom_portrait_orders ADD COLUMN payment_details TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN shipping_name TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN shipping_phone TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN shipping_address TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN shipping_city TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN shipping_state TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN shipping_pincode TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN payment_amount INTEGER');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN payment_transaction_ref TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN razorpay_order_id TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN payment_date TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE project_requests ADD COLUMN payment_details TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN shipping_name TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN shipping_phone TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN shipping_address TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN shipping_city TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN shipping_state TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN shipping_pincode TEXT');
  } catch {}
  try {
    db.exec("ALTER TABLE customer_inquiries ADD COLUMN payment_status TEXT DEFAULT 'unpaid'");
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN payment_amount INTEGER');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN payment_method TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN payment_transaction_ref TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN razorpay_order_id TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN payment_date TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN payment_details TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN rejection_reason TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN expected_completion_date TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN delivery_date TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE customer_inquiries ADD COLUMN progress_stage TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE shop_orders ADD COLUMN razorpay_order_id TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE shop_orders ADD COLUMN payment_details TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE shop_orders ADD COLUMN estimated_delivery_time TEXT');
  } catch {}
  try {
    db.exec('ALTER TABLE artist_profiles ADD COLUMN extra_head_charge INTEGER NOT NULL DEFAULT 0');
  } catch {}

  db.exec(`
    CREATE TABLE IF NOT EXISTS owner_notification_logs (
      id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      reference_id TEXT,
      title TEXT NOT NULL,
      recipient_email TEXT NOT NULL,
      status TEXT NOT NULL,
      provider TEXT,
      error TEXT,
      payload TEXT,
      created_at TEXT NOT NULL
    );
  `);

  // Customer Accounts & Sessions Tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS customer_users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      role TEXT NOT NULL DEFAULT 'customer',
      avatar TEXT,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS customer_sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      email TEXT NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL
    );
  `);

  seedInitialCustomerUsersIfEmpty(db);

  try {
    const existingArtists = db.prepare('SELECT id, starting_price, portfolio FROM artist_profiles WHERE sizes_and_rates IS NULL OR card_photos IS NULL').all() as any[];
    for (const a of existingArtists) {
      const portfolio = safeJsonParse(a.portfolio, []);
      const cardPhotos = portfolio.map((p: any) => (typeof p === 'string' ? p : p.image)).filter(Boolean).slice(0, 4);
      const sp = Number(a.starting_price) || 1500;
      const defaultSizes = `A4 (8" × 10") – ₹${sp.toLocaleString()}\nA3 (12" × 16") – ₹${Math.round(sp * 1.7).toLocaleString()}\nA2 (16" × 20") – ₹${Math.round(sp * 2.8).toLocaleString()}`;
      db.prepare(`
        UPDATE artist_profiles 
        SET card_photos = COALESCE(card_photos, ?),
            sizes_and_rates = COALESCE(sizes_and_rates, ?),
            artwork_surfaces = COALESCE(artwork_surfaces, 'Paper, Canvas')
        WHERE id = ?
      `).run(JSON.stringify(cardPhotos), defaultSizes, a.id);
    }
  } catch {}
}

function seedInitialArtists(db: DatabaseSync) {
  const insertStmt = db.prepare(`
    INSERT INTO artist_profiles (
      id, slug, name, avatar, cover_image, city, state, badge, verified,
      rating, reviews_count, starting_price, turnaround_days,
      available_for_commissions, can_work_from_photos, is_digital,
      mediums, styles, portrait_types, best_for, bio, portfolio,
      social_links, status, is_featured, waitlist_days, card_photos, sizes_and_rates, artwork_surfaces, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?, ?
    )
  `);

  const now = new Date().toISOString();

  for (const artist of MARKETPLACE_ARTISTS) {
    const portfolio = artist.portfolio || [];
    const cardPhotos = portfolio.map((p: any) => (typeof p === 'string' ? p : p.image)).filter(Boolean).slice(0, 4);
    const sp = artist.startingPrice || 2000;
    const defaultSizes = `A4 (8" × 10") – ₹${sp.toLocaleString()}\nA3 (12" × 16") – ₹${Math.round(sp * 1.7).toLocaleString()}\nA2 (16" × 20") – ₹${Math.round(sp * 2.8).toLocaleString()}`;

    insertStmt.run(
      artist.id || artist.slug,
      artist.slug,
      artist.name,
      artist.avatar || '',
      artist.coverImage || '',
      artist.city || '',
      artist.state || '',
      artist.badge || 'Verified Artist',
      artist.verified ? 1 : 0,
      0,
      0,
      sp,
      artist.turnaroundDays || 7,
      artist.availableForCommissions ? 1 : 0,
      artist.canWorkFromPhotos ? 1 : 0,
      artist.isDigital ? 1 : 0,
      JSON.stringify(artist.mediums || []),
      JSON.stringify(artist.styles || []),
      JSON.stringify(artist.portraitTypes || []),
      artist.bestFor || '',
      artist.bio || '',
      JSON.stringify(portfolio),
      JSON.stringify({ instagram: '', website: '' }),
      'published',
      1, // default featured
      0, // waitlist_days
      JSON.stringify(cardPhotos),
      defaultSizes,
      'Paper, Canvas',
      now,
      now
    );
  }
}

function seedInitialShopData(db: DatabaseSync) {
  try {
    const productCountRow = db.prepare('SELECT COUNT(*) as count FROM shop_products').get() as { count: number };
    if (productCountRow && productCountRow.count > 0) return;

    const now = new Date().toISOString();
    const artistMap = new Map<string, any>();

    for (const item of SHOP_ARTWORKS) {
      const artistKey = item.artist;
      if (!artistMap.has(artistKey)) {
        const slug = artistKey.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        artistMap.set(artistKey, {
          id: `artisan_${slug}`,
          slug,
          name: item.artist,
          avatar: item.images?.[0] || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
          coverImage: item.images?.[1] || item.images?.[0] || 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80',
          city: item.artistLocation ? item.artistLocation.split(',')[0].trim() : 'India',
          state: item.artistLocation ? (item.artistLocation.split(',')[1] || '').trim() : '',
          artStyleName: item.category || 'Handmade Fine Art',
          bio: `Master artisan and creator of handcrafted ${item.category} pieces based in ${item.artistLocation || 'India'}. Specializing in authentic techniques with insured safe packaging.`,
          portfolioImages: item.images || [],
          status: 'published',
          createdAt: now,
          updatedAt: now
        });
      }
    }

    const insertArtisan = db.prepare(`
      INSERT INTO shop_artisans (
        id, slug, name, avatar, cover_image, city, state, art_style_name,
        bio, portfolio_images, status, application_id, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const artisan of artistMap.values()) {
      insertArtisan.run(
        artisan.id,
        artisan.slug,
        artisan.name,
        artisan.avatar,
        artisan.coverImage,
        artisan.city,
        artisan.state,
        artisan.artStyleName,
        artisan.bio,
        JSON.stringify(artisan.portfolioImages),
        artisan.status,
        null,
        artisan.createdAt,
        artisan.updatedAt
      );
    }

    const insertProduct = db.prepare(`
      INSERT INTO shop_products (
        id, slug, title, artisan_id, artisan_name, art_style_name, category,
        price, formatted_price, images, medium, dimensions, stock, is_out_of_stock,
        dispatch_days, description, packaging_details, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of SHOP_ARTWORKS) {
      const artisan = artistMap.get(item.artist);
      insertProduct.run(
        item.id,
        item.slug,
        item.title || item.name,
        artisan?.id || null,
        item.artist,
        item.category || 'Handmade Fine Art',
        item.category || 'All Works',
        item.price,
        item.formattedPrice || `₹${item.price.toLocaleString()}`,
        JSON.stringify(item.images || []),
        item.medium || 'Handmade materials',
        item.dimensions || item.size || 'Standard',
        item.stock || 1,
        0, // not out of stock
        item.dispatchDays || 3,
        item.description || '',
        'Multi-layer bubble wrap, moisture barrier, reinforced corrugated packaging with wood protection.',
        'published',
        now,
        now
      );
    }
  } catch (err) {
    console.warn('Could not seed initial shop data:', err);
  }
}

// Convert DB row to frontend Artist object
export function mapRowToArtist(row: any) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    avatar: row.avatar,
    coverImage: row.cover_image,
    city: row.city,
    state: row.state,
    badge: row.badge,
    verified: Boolean(row.verified),
    rating: Number(row.rating),
    reviewsCount: Number(row.reviews_count),
    startingPrice: Number(row.starting_price),
    extraHeadCharge: row.extra_head_charge !== undefined && row.extra_head_charge !== null ? Number(row.extra_head_charge) : 0,
    turnaroundDays: Number(row.turnaround_days),
    availableForCommissions: Boolean(row.available_for_commissions),
    acceptsCommissions: row.accepts_commissions === undefined || row.accepts_commissions === null ? true : Boolean(row.accepts_commissions),
    waitlistDays: Number(row.waitlist_days || 0),
    cardPhotos: safeJsonParse(row.card_photos, []),
    sizesAndRates: row.sizes_and_rates || '',
    artworkSurfaces: row.artwork_surfaces || '',
    canWorkFromPhotos: Boolean(row.can_work_from_photos),
    isDigital: Boolean(row.is_digital),
    mediums: safeJsonParse(row.mediums, []),
    styles: safeJsonParse(row.styles, []),
    portraitTypes: safeJsonParse(row.portrait_types, []),
    bestFor: row.best_for,
    suitedFor: safeJsonParse(row.best_for, typeof row.best_for === 'string' ? row.best_for.split(',').map((s: string) => s.trim()).filter(Boolean) : []),
    bio: row.bio,
    portfolio: safeJsonParse(row.portfolio, []),
    socialLinks: safeJsonParse(row.social_links, {}),
    story: row.story || 'Art has been my lifelong passion and dedicated journey. Trained in traditional fine art atelier methods, my work explores the timeless interplay of light, emotion, and textural honesty. Every canvas or sketch begins with an intimate connection to the subject, preserving genuine heirloom beauty through handcrafted mastery without digital shortcuts.',
    storyLinks: safeJsonParse(row.story_links, [
      {
        id: "link-commission-default",
        title: "Commission a Bespoke Portrait",
        url: "/commissions/portrait-artists",
        type: "commission"
      },
      {
        id: "link-shop-default",
        title: "View Available Gallery Pieces",
        url: "/shop",
        type: "product"
      }
    ]),
    studioImage: row.studio_image || row.cover_image || row.avatar || '',
    status: row.status,
    isFeatured: Boolean(row.is_featured),
    applicationId: row.application_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Convert DB row to Shop Artisan object
export function mapRowToShopArtisan(row: any) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    avatar: row.avatar,
    coverImage: row.cover_image,
    city: row.city,
    state: row.state,
    artStyleName: row.art_style_name,
    bio: row.bio,
    portfolioImages: safeJsonParse(row.portfolio_images, []),
    status: row.status,
    applicationId: row.application_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Convert DB row to Shop Product object
export function mapRowToShopProduct(row: any) {
  if (!row) return null;
  const resolvedArtisanName =
    row.joined_artisan_name && (!row.artisan_name || row.artisan_name === 'Artisan')
      ? row.joined_artisan_name
      : row.joined_artisan_name || row.artisan_name || 'Artisan';
  const artisanLocation = row.joined_artisan_city
    ? `${row.joined_artisan_city}${row.joined_artisan_state ? `, ${row.joined_artisan_state}` : ''}`
    : undefined;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    artisanId: row.artisan_id,
    artisanName: resolvedArtisanName,
    artisanSlug: row.joined_artisan_slug || undefined,
    artisanLocation,
    artStyleName: row.art_style_name,
    category: row.category,
    price: Number(row.price),
    formattedPrice: row.formatted_price || `₹${Number(row.price).toLocaleString()}`,
    images: safeJsonParse(row.images, []),
    medium: row.medium,
    dimensions: row.dimensions,
    stock: Number(row.stock),
    isOutOfStock: Boolean(row.is_out_of_stock),
    acceptsMadeToOrder:
      row.accepts_made_to_order === undefined || row.accepts_made_to_order === null
        ? true
        : Boolean(row.accepts_made_to_order),
    dispatchDays: Number(row.dispatch_days),
    description: row.description,
    packagingDetails: row.packaging_details,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Convert DB row to Application object
export function mapRowToApplication(row: any) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    city: row.city,
    artForms: safeJsonParse(row.art_forms, []),
    instagram: row.instagram,
    portfolioLink: row.portfolio_link,
    experience: row.experience,
    about: row.about,
    sampleImages: safeJsonParse(row.sample_images, []),
    status: row.status,
    rejectionReason: row.rejection_reason,
    applicationType: row.application_type || 'portrait_artist',
    formData: safeJsonParse(row.form_data, null),
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at,
  };
}

function safeJsonParse(val: any, fallback: any) {
  if (!val) return fallback;
  if (typeof val !== 'string') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

// --- Query Functions ---

export function getPublishedReviewStatsMap(targetTypes: string[]): Map<string, { rating: number; reviewsCount: number }> {
  const db = getDb();
  const placeholders = targetTypes.map(() => '?').join(',');
  const rows = db.prepare(`
    SELECT LOWER(TRIM(target_slug)) as slug_key, COUNT(*) as cnt, AVG(rating) as avg_rating
    FROM customer_reviews
    WHERE status = 'published' AND target_slug IS NOT NULL AND TRIM(target_slug) != '' AND target_type IN (${placeholders})
    GROUP BY LOWER(TRIM(target_slug))
  `).all(...targetTypes) as any[];
  const map = new Map<string, { rating: number; reviewsCount: number }>();
  for (const r of rows) {
    if (r.slug_key) {
      map.set(String(r.slug_key), {
        rating: Number(Number(r.avg_rating || 0).toFixed(2)),
        reviewsCount: Number(r.cnt || 0),
      });
    }
  }
  return map;
}

function attachDynamicArtistRating(artist: any, statsMap?: Map<string, { rating: number; reviewsCount: number }>) {
  if (!artist) return null;
  const map = statsMap || getPublishedReviewStatsMap(['artist', 'portrait_artist']);
  const key = String(artist.slug || artist.id || '').trim().toLowerCase();
  const stats = key ? map.get(key) : undefined;
  return {
    ...artist,
    rating: stats ? stats.rating : 0,
    reviewsCount: stats ? stats.reviewsCount : 0,
  };
}

function attachDynamicProductRating(product: any, statsMap?: Map<string, { rating: number; reviewsCount: number }>) {
  if (!product) return null;
  const map = statsMap || getPublishedReviewStatsMap(['product']);
  const slugKey = String(product.slug || '').trim().toLowerCase();
  const idKey = String(product.id || '').trim().toLowerCase();
  const stats = (slugKey && map.get(slugKey)) || (idKey && map.get(idKey)) || undefined;
  return {
    ...product,
    rating: stats ? stats.rating : 0,
    reviewsCount: stats ? stats.reviewsCount : 0,
  };
}

// Public queries: ONLY published artists
export function getPublishedArtists(): any[] {
  const db = getDb();
  const rows = db.prepare(`
    SELECT * FROM artist_profiles 
    WHERE status = 'published'
    ORDER BY is_featured DESC, name ASC
  `).all();
  const statsMap = getPublishedReviewStatsMap(['artist', 'portrait_artist']);
  return rows.map((r) => attachDynamicArtistRating(mapRowToArtist(r), statsMap));
}

export function getPublishedArtistBySlug(slug: string): any | null {
  const db = getDb();
  let normalized = String(slug || '').trim();
  try {
    normalized = decodeURIComponent(normalized).trim();
  } catch {}
  if (!normalized) return null;
  const row = db.prepare(`
    SELECT * FROM artist_profiles 
    WHERE (LOWER(TRIM(slug)) = LOWER(?) OR id = ?) AND status = 'published'
  `).get(normalized, normalized);
  return attachDynamicArtistRating(mapRowToArtist(row));
}

// Admin queries: All artists regardless of status
export function getAllArtists(statusFilter?: string): any[] {
  const db = getDb();
  let query = 'SELECT * FROM artist_profiles';
  const params: any[] = [];
  if (statusFilter && statusFilter !== 'all') {
    query += ' WHERE status = ?';
    params.push(statusFilter);
  }
  query += ' ORDER BY updated_at DESC, name ASC';

  const rows = db.prepare(query).all(...params);
  const statsMap = getPublishedReviewStatsMap(['artist', 'portrait_artist']);
  return rows.map((r) => attachDynamicArtistRating(mapRowToArtist(r), statsMap));
}

export function getArtistById(id: string): any | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM artist_profiles WHERE id = ? OR slug = ?').get(id, id);
  return attachDynamicArtistRating(mapRowToArtist(row));
}

export function normalizeArtworkSurfacesText(raw: unknown, fallback = 'Paper, Canvas'): string {
  const list = Array.isArray(raw)
    ? raw.map((s) => String(s || '').trim()).filter(Boolean)
    : typeof raw === 'string'
    ? raw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const unique = Array.from(new Set(list));
  return unique.length > 0 ? unique.join(', ') : fallback;
}

export function createArtist(data: any): any {
  const db = getDb();
  const now = new Date().toISOString();
  const id = data.id || `art_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const slug = generateSlug(data.slug || data.name) || `artist-${Date.now().toString(36)}`;

  // Check unique slug
  let uniqueSlug = slug;
  let counter = 1;
  while (db.prepare('SELECT id FROM artist_profiles WHERE slug = ?').get(uniqueSlug)) {
    uniqueSlug = `${slug}-${counter++}`;
  }

  const insertStmt = db.prepare(`
    INSERT INTO artist_profiles (
      id, slug, name, avatar, cover_image, city, state, badge, verified,
      rating, reviews_count, starting_price, extra_head_charge, turnaround_days,
      available_for_commissions, accepts_commissions, can_work_from_photos, is_digital,
      mediums, styles, portrait_types, best_for, bio, portfolio,
      social_links, status, is_featured, application_id,
      waitlist_days, card_photos, sizes_and_rates, artwork_surfaces,
      story, story_links, studio_image,
      created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?
    )
  `);

  insertStmt.run(
    id,
    uniqueSlug,
    data.name || 'Unnamed Artist',
    data.avatar || '/logo.png',
    data.coverImage || data.avatar || '/logo.png',
    data.city || 'India',
    data.state || '',
    data.badge || 'Verified Artist',
    data.verified !== false ? 1 : 0,
    Number(data.rating) || 0,
    Number(data.reviewsCount) || 0,
    Number(data.startingPrice) || 1500,
    data.extraHeadCharge !== undefined && data.extraHeadCharge !== null ? Math.max(0, Number(data.extraHeadCharge) || 0) : 0,
    Number(data.turnaroundDays) || 7,
    data.availableForCommissions !== false ? 1 : 0,
    data.acceptsCommissions !== false ? 1 : 0,
    data.canWorkFromPhotos !== false ? 1 : 0,
    data.isDigital ? 1 : 0,
    JSON.stringify(data.mediums || []),
    JSON.stringify(data.styles || []),
    JSON.stringify(data.portraitTypes || []),
    data.bestFor || '',
    data.bio || '',
    JSON.stringify(data.portfolio || []),
    JSON.stringify(data.socialLinks || {}),
    data.status || 'published',
    data.isFeatured ? 1 : 0,
    data.applicationId || null,
    Number(data.waitlistDays || 0),
    JSON.stringify(data.cardPhotos || []),
    data.sizesAndRates || '',
    normalizeArtworkSurfacesText(data.artworkSurfaces ?? data.surfaces, 'Paper, Canvas'),
    data.story || '',
    JSON.stringify(data.storyLinks || []),
    data.studioImage || '',
    now,
    now
  );

  return getArtistById(id);
}

export function updateArtist(id: string, data: any): any {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM artist_profiles WHERE id = ?').get(id) as any;
  if (!existing) return null;

  const now = new Date().toISOString();
  let slug = data.slug ? generateSlug(data.slug) : existing.slug;

  // If slug changed, ensure uniqueness
  if (slug !== existing.slug) {
    let uniqueSlug = slug;
    let counter = 1;
    while (db.prepare('SELECT id FROM artist_profiles WHERE slug = ? AND id != ?').get(uniqueSlug, id)) {
      uniqueSlug = `${slug}-${counter++}`;
    }
    slug = uniqueSlug;
  }

  const updateStmt = db.prepare(`
    UPDATE artist_profiles SET
      slug = ?,
      name = ?,
      avatar = ?,
      cover_image = ?,
      city = ?,
      state = ?,
      badge = ?,
      verified = ?,
      rating = ?,
      reviews_count = ?,
      starting_price = ?,
      extra_head_charge = ?,
      turnaround_days = ?,
      available_for_commissions = ?,
      accepts_commissions = ?,
      can_work_from_photos = ?,
      is_digital = ?,
      mediums = ?,
      styles = ?,
      portrait_types = ?,
      best_for = ?,
      bio = ?,
      portfolio = ?,
      social_links = ?,
      status = ?,
      is_featured = ?,
      application_id = ?,
      waitlist_days = ?,
      card_photos = ?,
      sizes_and_rates = ?,
      artwork_surfaces = ?,
      story = ?,
      story_links = ?,
      studio_image = ?,
      updated_at = ?
    WHERE id = ?
  `);

  updateStmt.run(
    slug,
    data.name ?? existing.name,
    data.avatar ?? existing.avatar,
    data.coverImage ?? existing.cover_image,
    data.city ?? existing.city,
    data.state ?? existing.state,
    data.badge ?? existing.badge,
    data.verified !== undefined ? (data.verified ? 1 : 0) : existing.verified,
    data.rating !== undefined ? Number(data.rating) : existing.rating,
    data.reviewsCount !== undefined ? Number(data.reviewsCount) : existing.reviews_count,
    data.startingPrice !== undefined ? Number(data.startingPrice) : existing.starting_price,
    data.extraHeadCharge !== undefined ? Math.max(0, Number(data.extraHeadCharge) || 0) : (existing.extra_head_charge ?? 0),
    data.turnaroundDays !== undefined ? Number(data.turnaroundDays) : existing.turnaround_days,
    data.availableForCommissions !== undefined ? (data.availableForCommissions ? 1 : 0) : existing.available_for_commissions,
    data.acceptsCommissions !== undefined ? (data.acceptsCommissions ? 1 : 0) : (existing.accepts_commissions ?? 1),
    data.canWorkFromPhotos !== undefined ? (data.canWorkFromPhotos ? 1 : 0) : existing.can_work_from_photos,
    data.isDigital !== undefined ? (data.isDigital ? 1 : 0) : existing.is_digital,
    JSON.stringify(data.mediums ?? safeJsonParse(existing.mediums, [])),
    JSON.stringify(data.styles ?? safeJsonParse(existing.styles, [])),
    JSON.stringify(data.portraitTypes ?? safeJsonParse(existing.portrait_types, [])),
    data.bestFor ?? existing.best_for,
    data.bio ?? existing.bio,
    JSON.stringify(data.portfolio ?? safeJsonParse(existing.portfolio, [])),
    JSON.stringify(data.socialLinks ?? safeJsonParse(existing.social_links, {})),
    data.status ?? existing.status,
    data.isFeatured !== undefined ? (data.isFeatured ? 1 : 0) : existing.is_featured,
    data.applicationId !== undefined ? (data.applicationId || null) : existing.application_id,
    data.waitlistDays !== undefined ? Number(data.waitlistDays) : (existing.waitlist_days ?? 0),
    data.cardPhotos !== undefined ? JSON.stringify(data.cardPhotos) : (existing.card_photos ?? '[]'),
    data.sizesAndRates !== undefined ? data.sizesAndRates : (existing.sizes_and_rates ?? ''),
    (data.artworkSurfaces !== undefined || data.surfaces !== undefined)
      ? normalizeArtworkSurfacesText(data.artworkSurfaces ?? data.surfaces, '')
      : (existing.artwork_surfaces ?? 'Paper, Canvas'),
    data.story !== undefined ? data.story : (existing.story ?? ''),
    data.storyLinks !== undefined ? JSON.stringify(data.storyLinks) : (existing.story_links ?? '[]'),
    data.studioImage !== undefined ? data.studioImage : (existing.studio_image ?? ''),
    now,
    id
  );

  return getArtistById(id);
}

export function updateArtistStatus(id: string, status: string): any {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare('UPDATE artist_profiles SET status = ?, updated_at = ? WHERE id = ?').run(status, now, id);
  return getArtistById(id);
}

export function toggleArtistFeatured(id: string, isFeatured: boolean): any {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare('UPDATE artist_profiles SET is_featured = ?, updated_at = ? WHERE id = ?').run(isFeatured ? 1 : 0, now, id);
  return getArtistById(id);
}

export function deleteArtist(id: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM artist_profiles WHERE id = ?').run(id);
  return true;
}

// Applications queries
export function createApplication(data: any): any {
  const db = getDb();
  const now = new Date().toISOString();
  const id = getNextSequenceId('AV-APP');
  const appType = data.applicationType || data.application_type || 'portrait_artist';
  const formDataStr = data.formData ? JSON.stringify(data.formData) : (data.form_data ? (typeof data.form_data === 'string' ? data.form_data : JSON.stringify(data.form_data)) : null);

  const insertStmt = db.prepare(`
    INSERT INTO artist_applications (
      id, name, email, phone, city, art_forms, instagram, portfolio_link,
      experience, about, sample_images, status, application_type, form_data, created_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, 'pending', ?, ?, ?
    )
  `);

  insertStmt.run(
    id,
    data.name,
    data.email,
    data.phone,
    data.city,
    JSON.stringify(data.artForms || []),
    data.instagram || '',
    data.portfolioLink || '',
    data.experience || '',
    data.about || '',
    JSON.stringify(data.sampleImages || []),
    appType,
    formDataStr,
    now
  );

  return getApplicationById(id);
}

export function getApplications(statusFilter?: string, typeFilter?: string): any[] {
  const db = getDb();
  let query = 'SELECT * FROM artist_applications WHERE 1=1';
  const params: any[] = [];
  if (statusFilter && statusFilter !== 'all') {
    query += ' AND status = ?';
    params.push(statusFilter);
  }
  if (typeFilter && typeFilter !== 'all') {
    query += ' AND application_type = ?';
    params.push(typeFilter);
  }
  query += ' ORDER BY created_at DESC';

  const rows = db.prepare(query).all(...params);
  return rows.map(mapRowToApplication);
}

export function getApplicationById(id: string): any | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM artist_applications WHERE id = ?').get(id);
  return mapRowToApplication(row);
}

export function updateApplicationStatus(id: string, status: string, rejectionReason?: string): any {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE artist_applications 
    SET status = ?, rejection_reason = ?, reviewed_at = ? 
    WHERE id = ?
  `).run(status, rejectionReason || null, now, id);
  return getApplicationById(id);
}

export function deleteApplication(id: string): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM artist_applications WHERE id = ?').run(id);
  return result.changes > 0;
}

// Sessions
export function createAdminSession(tokenHash: string, email: string, expiresAt: string) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT OR REPLACE INTO admin_sessions (token_hash, email, created_at, expires_at)
    VALUES (?, ?, ?, ?)
  `).run(tokenHash, email, now, expiresAt);
}

export function getAdminSession(tokenHash: string): any | null {
  const db = getDb();
  const now = new Date().toISOString();
  const row = db.prepare(`
    SELECT * FROM admin_sessions 
    WHERE token_hash = ? AND expires_at > ?
  `).get(tokenHash, now);
  return row || null;
}

export function deleteAdminSession(tokenHash: string) {
  const db = getDb();
  db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
}

export function deleteExpiredSessions() {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(now);
  db.prepare('DELETE FROM customer_sessions WHERE expires_at <= ?').run(now);
}

// -------------------------------------------------------------
// Customer Accounts & Sessions (Password-Protected Auth)
// -------------------------------------------------------------
export interface PublicCustomerUser {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: 'customer' | 'artist';
  avatar: string;
  createdAt: string;
}

export interface CustomerUserRecord extends PublicCustomerUser {
  passwordHash: string;
  updatedAt: string;
}

export function hashCustomerPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyCustomerPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;
    return crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

function mapRowToCustomerUser(row: any): CustomerUserRecord {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    phone: row.phone || '',
    role: row.role === 'artist' ? 'artist' : 'customer',
    avatar: row.avatar || '',
    passwordHash: row.password_hash,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toPublicCustomerUser(user: CustomerUserRecord): PublicCustomerUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
    avatar: user.avatar,
    createdAt: user.createdAt,
  };
}

function seedInitialCustomerUsersIfEmpty(db: DatabaseSync) {
  try {
    const count = (db.prepare('SELECT COUNT(*) as c FROM customer_users').get() as any)?.c || 0;
    if (count > 0) return;

    const demoPassword = process.env.DEMO_USER_PASSWORD || 'ArtisteViva@Demo2026!';
    const now = new Date().toISOString();
    const seededAccounts: Array<{
      id: string;
      email: string;
      name: string;
      phone: string;
      role: 'customer' | 'artist';
      avatar: string;
    }> = [
      {
        id: 'usr_seed_ritu',
        email: 'ritu.kapoor@example.com',
        name: 'Ritu Kapoor',
        phone: '+91 98765 12345',
        role: 'customer',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
      },
      {
        id: 'usr_seed_aarav_m',
        email: 'aarav.malhotra@example.com',
        name: 'Aarav Malhotra',
        phone: '+91 98112 34567',
        role: 'artist',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      },
      {
        id: 'usr_seed_vikram',
        email: 'vikram.sen@example.com',
        name: 'Vikram Sen',
        phone: '+91 98111 22334',
        role: 'customer',
        avatar: '',
      },
      {
        id: 'usr_seed_devika',
        email: 'devika.nair@example.com',
        name: 'Devika Nair',
        phone: '+91 97777 88899',
        role: 'customer',
        avatar: '',
      },
      {
        id: 'usr_seed_aditi',
        email: 'aditi.rao@example.com',
        name: 'Aditi Rao',
        phone: '+91 96666 55544',
        role: 'customer',
        avatar: '',
      },
      {
        id: 'usr_seed_sanya',
        email: 'sanya.mirza@example.com',
        name: 'Sanya Mirza',
        phone: '+91 95555 44433',
        role: 'customer',
        avatar: '',
      },
      {
        id: 'usr_seed_aarav_s',
        email: 'aarav.sharma@example.com',
        name: 'Aarav Sharma',
        phone: '+91 98765 43210',
        role: 'customer',
        avatar: '',
      },
    ];

    const insertStmt = db.prepare(`
      INSERT OR IGNORE INTO customer_users (
        id, email, name, phone, role, avatar, password_hash, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const acc of seededAccounts) {
      insertStmt.run(
        acc.id,
        acc.email,
        acc.name,
        acc.phone,
        acc.role,
        acc.avatar,
        hashCustomerPassword(demoPassword),
        now,
        now
      );
    }
  } catch (err) {
    console.warn('Could not seed initial customer users:', err);
  }
}

export function getCustomerUserByEmail(email: string): CustomerUserRecord | null {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  const row = db.prepare('SELECT * FROM customer_users WHERE email = ?').get(normalized) as any;
  return row ? mapRowToCustomerUser(row) : null;
}

export function createCustomerUser(data: {
  email: string;
  name: string;
  phone?: string;
  role?: 'customer' | 'artist';
  avatar?: string;
  password: string;
}): PublicCustomerUser {
  const db = getDb();
  const normalizedEmail = data.email.trim().toLowerCase();
  const existing = getCustomerUserByEmail(normalizedEmail);
  if (existing) {
    throw new Error('An account with this email already exists.');
  }

  const now = new Date().toISOString();
  const id = `usr_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
  const role = data.role === 'artist' ? 'artist' : 'customer';
  const passwordHash = hashCustomerPassword(data.password);

  db.prepare(`
    INSERT INTO customer_users (
      id, email, name, phone, role, avatar, password_hash, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    normalizedEmail,
    data.name.trim(),
    (data.phone || '').trim(),
    role,
    (data.avatar || '').trim(),
    passwordHash,
    now,
    now
  );

  const created = getCustomerUserByEmail(normalizedEmail);
  if (!created) {
    throw new Error('Failed to create customer user.');
  }
  return toPublicCustomerUser(created);
}

export function createCustomerSessionRecord(
  tokenHash: string,
  userId: string,
  email: string,
  expiresAt: string
) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT OR REPLACE INTO customer_sessions (token_hash, user_id, email, created_at, expires_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(tokenHash, userId, email.trim().toLowerCase(), now, expiresAt);
}

export function getCustomerSessionRecord(tokenHash: string): {
  session: { tokenHash: string; userId: string; email: string; expiresAt: string };
  user: PublicCustomerUser;
} | null {
  const db = getDb();
  const now = new Date().toISOString();
  const row = db.prepare(`
    SELECT
      s.token_hash as s_token_hash,
      s.user_id as s_user_id,
      s.email as s_email,
      s.expires_at as s_expires_at,
      u.*
    FROM customer_sessions s
    JOIN customer_users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > ?
  `).get(tokenHash, now) as any;

  if (!row) return null;

  return {
    session: {
      tokenHash: row.s_token_hash,
      userId: row.s_user_id,
      email: row.s_email,
      expiresAt: row.s_expires_at,
    },
    user: toPublicCustomerUser(mapRowToCustomerUser(row)),
  };
}

export function deleteCustomerSessionRecord(tokenHash: string) {
  const db = getDb();
  db.prepare('DELETE FROM customer_sessions WHERE token_hash = ?').run(tokenHash);
}

function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// -------------------------------------------------------------
// Contact Settings
// -------------------------------------------------------------
export interface ContactSettings {
  id: string;
  contactEmail: string;
  whatsappNumber: string;
  defaultWhatsappMessage: string;
  updatedAt: string;
  whatsappUrl?: string;
}

export function formatWhatsAppUrl(whatsappNumber: string, message?: string): string {
  // Strip all non-digit characters except leading plus if any
  const cleanDigits = whatsappNumber.replace(/[^\d]/g, '');
  const encodedMsg = message ? encodeURIComponent(message) : '';
  return `https://wa.me/${cleanDigits}${encodedMsg ? `?text=${encodedMsg}` : ''}`;
}

export function getContactSettings(): ContactSettings {
  const db = getDb();
  let row = db.prepare('SELECT * FROM contact_settings WHERE id = ?').get('default') as any;
  if (!row) {
    const defaultEmail = process.env.CONTACT_EMAIL || 'contact@artisteviva.com';
    const defaultWhatsApp = process.env.WHATSAPP_NUMBER || '+91 98765 43210';
    const defaultMessage = 'Hello Artiste Viva, I would like to inquire about a custom handmade art commission.';
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO contact_settings (id, contact_email, whatsapp_number, default_whatsapp_message, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `).run('default', defaultEmail, defaultWhatsApp, defaultMessage, now);
    row = {
      id: 'default',
      contact_email: defaultEmail,
      whatsapp_number: defaultWhatsApp,
      default_whatsapp_message: defaultMessage,
      updated_at: now
    };
  }

  const settings: ContactSettings = {
    id: row.id,
    contactEmail: row.contact_email,
    whatsappNumber: row.whatsapp_number,
    defaultWhatsappMessage: row.default_whatsapp_message || '',
    updatedAt: row.updated_at,
  };
  settings.whatsappUrl = formatWhatsAppUrl(settings.whatsappNumber, settings.defaultWhatsappMessage);
  return settings;
}

export function updateContactSettings(data: {
  contactEmail: string;
  whatsappNumber: string;
  defaultWhatsappMessage?: string;
}): ContactSettings {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO contact_settings (id, contact_email, whatsapp_number, default_whatsapp_message, updated_at)
    VALUES ('default', ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      contact_email = excluded.contact_email,
      whatsapp_number = excluded.whatsapp_number,
      default_whatsapp_message = excluded.default_whatsapp_message,
      updated_at = excluded.updated_at
  `).run(
    data.contactEmail.trim(),
    data.whatsappNumber.trim(),
    (data.defaultWhatsappMessage || '').trim(),
    now
  );

  return getContactSettings();
}

// -------------------------------------------------------------
// Mail Delivery Settings (SMTP / Resend - Editable in Owner Portal)
// -------------------------------------------------------------
export interface MailSettings {
  provider: 'auto' | 'smtp' | 'resend';
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPass: string;
  smtpFrom: string;
  resendApiKey: string;
  resendFrom: string;
  sendCustomerBills: boolean;
  updatedAt: string;
}

export interface MaskedMailSettings {
  provider: 'auto' | 'smtp' | 'resend';
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  hasSmtpPass: boolean;
  smtpPassSource: 'database' | 'env' | 'none';
  smtpFrom: string;
  hasResendApiKey: boolean;
  resendKeySource: 'database' | 'env' | 'none';
  resendFrom: string;
  sendCustomerBills: boolean;
  updatedAt: string;
}

function readRawDbMailSettings(): Partial<MailSettings> {
  try {
    const db = getDb();
    const row = db
      .prepare('SELECT content, updated_at FROM site_content WHERE id = ?')
      .get('mail_settings') as { content: string; updated_at: string } | undefined;
    if (!row?.content) return {};
    const parsed = JSON.parse(row.content);
    return parsed && typeof parsed === 'object' ? { ...parsed, updatedAt: row.updated_at } : {};
  } catch {
    return {};
  }
}

export function getMailSettings(): MailSettings {
  const dbCfg = readRawDbMailSettings();
  const portNum = Number(dbCfg.smtpPort || process.env.SMTP_PORT || 587);
  const secureBool =
    typeof dbCfg.smtpSecure === 'boolean'
      ? dbCfg.smtpSecure
      : process.env.SMTP_SECURE === 'true' || portNum === 465;

  const provider =
    dbCfg.provider === 'smtp' || dbCfg.provider === 'resend' || dbCfg.provider === 'auto'
      ? dbCfg.provider
      : 'auto';

  return {
    provider,
    smtpHost: String(dbCfg.smtpHost ?? process.env.SMTP_HOST ?? '').trim(),
    smtpPort: Number.isFinite(portNum) && portNum > 0 ? portNum : 587,
    smtpSecure: secureBool,
    smtpUser: String(dbCfg.smtpUser ?? process.env.SMTP_USER ?? '').trim(),
    smtpPass: String(dbCfg.smtpPass ?? process.env.SMTP_PASS ?? '').trim(),
    smtpFrom: String(dbCfg.smtpFrom ?? process.env.SMTP_FROM ?? '').trim(),
    resendApiKey: String(dbCfg.resendApiKey ?? process.env.RESEND_API_KEY ?? '').trim(),
    resendFrom: String(dbCfg.resendFrom ?? process.env.RESEND_FROM ?? '').trim(),
    sendCustomerBills: dbCfg.sendCustomerBills !== false,
    updatedAt: dbCfg.updatedAt || '',
  };
}

export function getMaskedMailSettings(): MaskedMailSettings {
  const dbCfg = readRawDbMailSettings();
  const full = getMailSettings();

  const dbHasPass = Boolean(dbCfg.smtpPass && String(dbCfg.smtpPass).trim());
  const envHasPass = Boolean(process.env.SMTP_PASS && process.env.SMTP_PASS.trim());
  const dbHasResend = Boolean(dbCfg.resendApiKey && String(dbCfg.resendApiKey).trim());
  const envHasResend = Boolean(process.env.RESEND_API_KEY && process.env.RESEND_API_KEY.trim());

  return {
    provider: full.provider,
    smtpHost: full.smtpHost,
    smtpPort: full.smtpPort,
    smtpSecure: full.smtpSecure,
    smtpUser: full.smtpUser,
    hasSmtpPass: Boolean(full.smtpPass),
    smtpPassSource: dbHasPass ? 'database' : envHasPass ? 'env' : 'none',
    smtpFrom: full.smtpFrom,
    hasResendApiKey: Boolean(full.resendApiKey),
    resendKeySource: dbHasResend ? 'database' : envHasResend ? 'env' : 'none',
    resendFrom: full.resendFrom,
    sendCustomerBills: full.sendCustomerBills,
    updatedAt: full.updatedAt,
  };
}

export function updateMailSettings(data: {
  provider?: 'auto' | 'smtp' | 'resend';
  smtpHost?: string;
  smtpPort?: number;
  smtpSecure?: boolean;
  smtpUser?: string;
  smtpPass?: string;
  clearSmtpPass?: boolean;
  smtpFrom?: string;
  resendApiKey?: string;
  clearResendApiKey?: boolean;
  resendFrom?: string;
  sendCustomerBills?: boolean;
}): MaskedMailSettings {
  const db = getDb();
  const existingDb = readRawDbMailSettings();
  const now = new Date().toISOString();

  const nextPass = data.clearSmtpPass
    ? ''
    : data.smtpPass && data.smtpPass.trim() && !data.smtpPass.includes('••')
      ? data.smtpPass.trim()
      : String(existingDb.smtpPass || '');

  const nextResendKey = data.clearResendApiKey
    ? ''
    : data.resendApiKey && data.resendApiKey.trim() && !data.resendApiKey.includes('••')
      ? data.resendApiKey.trim()
      : String(existingDb.resendApiKey || '');

  const portNum = Number(data.smtpPort ?? existingDb.smtpPort ?? 587);
  const nextPayload = {
    provider: data.provider || existingDb.provider || 'auto',
    smtpHost: (data.smtpHost ?? existingDb.smtpHost ?? '').trim(),
    smtpPort: Number.isFinite(portNum) && portNum > 0 && portNum <= 65535 ? Math.floor(portNum) : 587,
    smtpSecure:
      typeof data.smtpSecure === 'boolean'
        ? data.smtpSecure
        : typeof existingDb.smtpSecure === 'boolean'
          ? existingDb.smtpSecure
          : portNum === 465,
    smtpUser: (data.smtpUser ?? existingDb.smtpUser ?? '').trim(),
    smtpPass: nextPass,
    smtpFrom: (data.smtpFrom ?? existingDb.smtpFrom ?? '').trim(),
    resendApiKey: nextResendKey,
    resendFrom: (data.resendFrom ?? existingDb.resendFrom ?? '').trim(),
    sendCustomerBills:
      typeof data.sendCustomerBills === 'boolean'
        ? data.sendCustomerBills
        : existingDb.sendCustomerBills !== false,
  };

  db.prepare(`
    INSERT INTO site_content (id, content, updated_at)
    VALUES ('mail_settings', ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      content = excluded.content,
      updated_at = excluded.updated_at
  `).run(JSON.stringify(nextPayload), now);

  return getMaskedMailSettings();
}

// -------------------------------------------------------------
// Payment Settings & Methods (Editable in Owner Portal)
// -------------------------------------------------------------
export interface PaymentSettings {
  id: string;
  razorpayEnabled: boolean;
  razorpayKeyId: string;
  razorpayKeySecret?: string;
  currency: string;
  upiEnabled: boolean;
  upiId: string;
  upiQrNote: string;
  cardsEnabled: boolean;
  netbankingEnabled: boolean;
  bankTransferEnabled: boolean;
  bankAccountName: string;
  bankName: string;
  bankAccountNumber: string;
  bankIfscCode: string;
  bankBranch: string;
  codEnabled: boolean;
  codMaxLimit: number;
  codNotes: string;
  depositPercentage: number;
  escrowBadgeEnabled: boolean;
  updatedAt: string;
}

export function getPaymentSettings(): PaymentSettings {
  const db = getDb();
  let row = db.prepare('SELECT * FROM payment_settings WHERE id = ?').get('default') as any;
  if (!row) {
    const defaultKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || 'rzp_test_ArtisteVivaKey2026';
    const defaultSecret = process.env.RAZORPAY_KEY_SECRET || 'art_viva_razorpay_secret_dev_2026';
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO payment_settings (
        id, razorpay_enabled, razorpay_key_id, razorpay_key_secret, currency,
        upi_enabled, upi_id, upi_qr_note, cards_enabled, netbanking_enabled,
        bank_transfer_enabled, bank_account_name, bank_name, bank_account_number, bank_ifsc_code, bank_branch,
        cod_enabled, cod_max_limit, cod_notes, deposit_percentage, escrow_badge_enabled, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'default', 1, defaultKeyId, defaultSecret, 'INR',
      1, 'artisteviva@okaxis', '', 1, 1,
      0, '', '', '', '', '',
      0, 0, '', 100, 1, now
    );
    row = db.prepare('SELECT * FROM payment_settings WHERE id = ?').get('default') as any;
  }

  return {
    id: row.id,
    razorpayEnabled: Boolean(row.razorpay_enabled),
    razorpayKeyId: row.razorpay_key_id || '',
    razorpayKeySecret: row.razorpay_key_secret || '',
    currency: row.currency || 'INR',
    upiEnabled: Boolean(row.upi_enabled),
    upiId: row.upi_id || 'artisteviva@okaxis',
    upiQrNote: row.upi_qr_note || '',
    cardsEnabled: Boolean(row.cards_enabled),
    netbankingEnabled: Boolean(row.netbanking_enabled),
    bankTransferEnabled: false,
    bankAccountName: row.bank_account_name || '',
    bankName: row.bank_name || '',
    bankAccountNumber: row.bank_account_number || '',
    bankIfscCode: row.bank_ifsc_code || '',
    bankBranch: row.bank_branch || '',
    codEnabled: false,
    codMaxLimit: Number(row.cod_max_limit) || 15000,
    codNotes: row.cod_notes || '',
    depositPercentage: Number(row.deposit_percentage) || 100,
    escrowBadgeEnabled: Boolean(row.escrow_badge_enabled),
    updatedAt: row.updated_at,
  };
}

export function getPublicPaymentSettings(): Omit<PaymentSettings, 'razorpayKeySecret'> {
  const full = getPaymentSettings();
  const { razorpayKeySecret, ...publicSettings } = full;
  return publicSettings;
}

export function updatePaymentSettings(data: Partial<PaymentSettings>): PaymentSettings {
  const db = getDb();
  const current = getPaymentSettings();
  const now = new Date().toISOString();

  const updated: PaymentSettings = {
    id: 'default',
    razorpayEnabled: data.razorpayEnabled !== undefined ? Boolean(data.razorpayEnabled) : current.razorpayEnabled,
    razorpayKeyId: data.razorpayKeyId !== undefined ? data.razorpayKeyId : current.razorpayKeyId,
    razorpayKeySecret: (data.razorpayKeySecret !== undefined && data.razorpayKeySecret !== '') ? data.razorpayKeySecret : (current.razorpayKeySecret || ''),
    currency: data.currency !== undefined ? data.currency : (current.currency || 'INR'),
    upiEnabled: data.upiEnabled !== undefined ? Boolean(data.upiEnabled) : current.upiEnabled,
    upiId: data.upiId !== undefined ? data.upiId : (current.upiId || ''),
    upiQrNote: data.upiQrNote !== undefined ? data.upiQrNote : (current.upiQrNote || ''),
    cardsEnabled: data.cardsEnabled !== undefined ? Boolean(data.cardsEnabled) : current.cardsEnabled,
    netbankingEnabled: data.netbankingEnabled !== undefined ? Boolean(data.netbankingEnabled) : current.netbankingEnabled,
    bankTransferEnabled: false,
    bankAccountName: data.bankAccountName !== undefined ? data.bankAccountName : (current.bankAccountName || ''),
    bankName: data.bankName !== undefined ? data.bankName : (current.bankName || ''),
    bankAccountNumber: data.bankAccountNumber !== undefined ? data.bankAccountNumber : (current.bankAccountNumber || ''),
    bankIfscCode: data.bankIfscCode !== undefined ? data.bankIfscCode : (current.bankIfscCode || ''),
    bankBranch: data.bankBranch !== undefined ? data.bankBranch : (current.bankBranch || ''),
    codEnabled: false,
    codMaxLimit: data.codMaxLimit !== undefined ? data.codMaxLimit : (current.codMaxLimit || 15000),
    codNotes: data.codNotes !== undefined ? data.codNotes : (current.codNotes || ''),
    depositPercentage: data.depositPercentage !== undefined ? data.depositPercentage : (current.depositPercentage || 100),
    escrowBadgeEnabled: data.escrowBadgeEnabled !== undefined ? Boolean(data.escrowBadgeEnabled) : current.escrowBadgeEnabled,
    updatedAt: now,
  };

  db.prepare(`
    INSERT INTO payment_settings (
      id, razorpay_enabled, razorpay_key_id, razorpay_key_secret, currency,
      upi_enabled, upi_id, upi_qr_note, cards_enabled, netbanking_enabled,
      bank_transfer_enabled, bank_account_name, bank_name, bank_account_number, bank_ifsc_code, bank_branch,
      cod_enabled, cod_max_limit, cod_notes, deposit_percentage, escrow_badge_enabled, updated_at
    ) VALUES ('default', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      razorpay_enabled = excluded.razorpay_enabled,
      razorpay_key_id = excluded.razorpay_key_id,
      razorpay_key_secret = excluded.razorpay_key_secret,
      currency = excluded.currency,
      upi_enabled = excluded.upi_enabled,
      upi_id = excluded.upi_id,
      upi_qr_note = excluded.upi_qr_note,
      cards_enabled = excluded.cards_enabled,
      netbanking_enabled = excluded.netbanking_enabled,
      bank_transfer_enabled = excluded.bank_transfer_enabled,
      bank_account_name = excluded.bank_account_name,
      bank_name = excluded.bank_name,
      bank_account_number = excluded.bank_account_number,
      bank_ifsc_code = excluded.bank_ifsc_code,
      bank_branch = excluded.bank_branch,
      cod_enabled = excluded.cod_enabled,
      cod_max_limit = excluded.cod_max_limit,
      cod_notes = excluded.cod_notes,
      deposit_percentage = excluded.deposit_percentage,
      escrow_badge_enabled = excluded.escrow_badge_enabled,
      updated_at = excluded.updated_at
  `).run(
    updated.razorpayEnabled ? 1 : 0,
    updated.razorpayKeyId ?? '',
    updated.razorpayKeySecret ?? '',
    updated.currency ?? 'INR',
    updated.upiEnabled ? 1 : 0,
    updated.upiId ?? '',
    updated.upiQrNote ?? '',
    updated.cardsEnabled ? 1 : 0,
    updated.netbankingEnabled ? 1 : 0,
    updated.bankTransferEnabled ? 1 : 0,
    updated.bankAccountName ?? '',
    updated.bankName ?? '',
    updated.bankAccountNumber ?? '',
    updated.bankIfscCode ?? '',
    updated.bankBranch ?? '',
    updated.codEnabled ? 1 : 0,
    updated.codMaxLimit ?? 15000,
    updated.codNotes ?? '',
    updated.depositPercentage ?? 100,
    updated.escrowBadgeEnabled ? 1 : 0,
    now
  );

  return getPaymentSettings();
}

// -------------------------------------------------------------
// Customer Inquiries
// -------------------------------------------------------------
export interface CustomerInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  inquiryType: string;
  message: string;
  sourcePage: string;
  metadata?: any;
  status: 'new' | 'in_progress' | 'resolved';
  notificationStatus: 'sent' | 'skipped_no_config' | 'failed' | 'pending';
  notificationError?: string;
  workflowStatus?: string;
  quotePrice?: number | null;
  artistName?: string | null;
  progressPreviewImage?: string | null;
  courierName?: string | null;
  trackingId?: string | null;
  shippingName?: string | null;
  shippingPhone?: string | null;
  shippingAddress?: string | null;
  shippingCity?: string | null;
  shippingState?: string | null;
  shippingPincode?: string | null;
  paymentStatus?: string | null;
  paymentAmount?: number | null;
  paymentMethod?: string | null;
  paymentTransactionRef?: string | null;
  razorpayOrderId?: string | null;
  paymentDate?: string | null;
  paymentDetails?: any;
  rejectionReason?: string | null;
  expectedCompletionDate?: string | null;
  deliveryDate?: string | null;
  progressStage?: string | null;
  history?: Array<{ timestamp: string; action: string; actor: string; notes?: string }>;
  createdAt: string;
  updatedAt: string;
}

export function mapRowToInquiry(row: any): CustomerInquiry {
  let metadataObj = null;
  if (row.metadata) {
    try {
      metadataObj = JSON.parse(row.metadata);
    } catch {
      metadataObj = row.metadata;
    }
  }

  const hist = safeJsonParse(row.history, []);
  const initialHistory = Array.isArray(hist) && hist.length > 0
    ? hist
    : [{
        timestamp: row.created_at,
        action: 'Request Submitted',
        actor: row.name || 'Customer',
        notes: `Inquiry received (${row.inquiry_type}).`,
      }];

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    inquiryType: row.inquiry_type,
    message: row.message,
    sourcePage: row.source_page,
    metadata: metadataObj,
    status: row.status,
    notificationStatus: row.notification_status,
    notificationError: row.notification_error || undefined,
    workflowStatus: row.workflow_status || 'new',
    quotePrice: row.quote_price != null ? Number(row.quote_price) : null,
    artistName: row.artist_name || null,
    progressPreviewImage: row.progress_preview_image || null,
    courierName: row.courier_name || null,
    trackingId: row.tracking_id || null,
    shippingName: row.shipping_name || null,
    shippingPhone: row.shipping_phone || null,
    shippingAddress: row.shipping_address || null,
    shippingCity: row.shipping_city || null,
    shippingState: row.shipping_state || null,
    shippingPincode: row.shipping_pincode || null,
    paymentStatus: row.payment_status || 'unpaid',
    paymentAmount: row.payment_amount != null ? Number(row.payment_amount) : null,
    paymentMethod: row.payment_method || null,
    paymentTransactionRef: row.payment_transaction_ref || null,
    razorpayOrderId: row.razorpay_order_id || null,
    paymentDate: row.payment_date || null,
    paymentDetails: safeJsonParse(row.payment_details, null),
    rejectionReason: row.rejection_reason || null,
    expectedCompletionDate: row.expected_completion_date || null,
    deliveryDate: row.delivery_date || null,
    progressStage: row.progress_stage || null,
    history: initialHistory,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createInquiry(data: {
  name: string;
  email: string;
  phone?: string;
  inquiryType: string;
  message: string;
  sourcePage: string;
  metadata?: any;
  status?: 'new' | 'in_progress' | 'resolved';
  notificationStatus?: 'sent' | 'skipped_no_config' | 'failed' | 'pending';
  notificationError?: string;
}): CustomerInquiry {
  const db = getDb();
  const typeLower = String(data.inquiryType || '').toLowerCase();
  const catLower = String(data.metadata?.inquiryCategory || '').toLowerCase();
  const sourceLower = String(data.sourcePage || '').toLowerCase();
  const isSimilarPiece =
    typeLower === 'commission_this_piece' ||
    typeLower === 'commission_similar_piece' ||
    sourceLower.includes('/commission') ||
    data.metadata?.type === 'commission_this_piece' ||
    data.metadata?.type === 'commission_similar_piece';
  const isArtistSupport = !isSimilarPiece && (typeLower.includes('artist') || catLower.includes('artist'));
  const isCustomerSupport = !isSimilarPiece && !isArtistSupport && (
    typeLower.includes('support') ||
    typeLower.includes('customer') ||
    typeLower === 'general' ||
    sourceLower.includes('/contact')
  );

  const id = isSimilarPiece
    ? getNextSequenceId('AV-SIM')
    : isArtistSupport
    ? getNextSequenceId('AV-AS')
    : isCustomerSupport
    ? getNextSequenceId('AV-CS')
    : getNextSequenceId('AV-INQ');
  const now = new Date().toISOString();
  const status = data.status || 'new';
  const notifStatus = data.notificationStatus || 'pending';
  const metaStr = data.metadata ? JSON.stringify(data.metadata) : null;

  db.prepare(`
    INSERT INTO customer_inquiries (
      id, name, email, phone, inquiry_type, message,
      source_page, metadata, status, notification_status,
      notification_error, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?
    )
  `).run(
    id,
    data.name.trim(),
    data.email.trim(),
    data.phone ? data.phone.trim() : '',
    data.inquiryType.trim(),
    data.message.trim(),
    data.sourcePage || '/contact',
    metaStr,
    status,
    notifStatus,
    data.notificationError || null,
    now,
    now
  );

  return getInquiryById(id)!;
}

export function getAllInquiries(statusFilter?: string): CustomerInquiry[] {
  const db = getDb();
  let rows: any[];
  if (statusFilter && statusFilter !== 'all') {
    rows = db.prepare('SELECT * FROM customer_inquiries WHERE status = ? ORDER BY created_at DESC').all(statusFilter);
  } else {
    rows = db.prepare('SELECT * FROM customer_inquiries ORDER BY created_at DESC').all();
  }
  return rows.map(mapRowToInquiry);
}

export function getInquiryById(id: string): CustomerInquiry | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM customer_inquiries WHERE id = ?').get(id);
  if (!row) return null;
  return mapRowToInquiry(row);
}

export function updateInquiryStatus(id: string, status: 'new' | 'in_progress' | 'resolved'): CustomerInquiry | null {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare('UPDATE customer_inquiries SET status = ?, updated_at = ? WHERE id = ?').run(status, now, id);
  return getInquiryById(id);
}

export function updateInquiryNotification(id: string, status: string, error?: string) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare('UPDATE customer_inquiries SET notification_status = ?, notification_error = ?, updated_at = ? WHERE id = ?')
    .run(status, error || null, now, id);
}

export function deleteInquiry(id: string): boolean {
  const db = getDb();
  const info = db.prepare('DELETE FROM customer_inquiries WHERE id = ?').run(id);
  return (info as any)?.changes > 0;
}

export function getSimilarPieceRequests(): CustomerInquiry[] {
  const db = getDb();
  const rows = db.prepare(`
    SELECT * FROM customer_inquiries
    WHERE inquiry_type IN ('commission_this_piece', 'commission_similar_piece')
       OR source_page LIKE '%/commission%'
    ORDER BY created_at DESC
  `).all();
  return rows.map(mapRowToInquiry);
}

export function getContactSupportInquiries(): CustomerInquiry[] {
  const db = getDb();
  const rows = db.prepare(`
    SELECT * FROM customer_inquiries
    WHERE (source_page = '/contact' OR source_page LIKE '%/contact%')
      AND inquiry_type NOT IN ('commission_this_piece', 'commission_similar_piece')
    ORDER BY created_at DESC
  `).all();
  return rows.map(mapRowToInquiry);
}

export function updateSimilarPieceWorkflow(id: string, update: {
  workflowStatus?: string;
  quotePrice?: number;
  artistName?: string;
  progressPreviewImage?: string;
  progressStage?: string;
  courierName?: string;
  trackingId?: string;
  rejectionReason?: string | null;
  expectedCompletionDate?: string | null;
  deliveryDate?: string | null;
  shippingName?: string;
  shippingPhone?: string;
  shippingAddress?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingPincode?: string;
  paymentStatus?: string;
  paymentAmount?: number;
  paymentMethod?: string;
  paymentTransactionRef?: string;
  razorpayOrderId?: string;
  paymentDate?: string;
  paymentDetails?: any;
  note?: string;
  actor?: string;
}): CustomerInquiry {
  const db = getDb();
  const now = new Date().toISOString();
  const row = db.prepare('SELECT * FROM customer_inquiries WHERE id = ?').get(id) as any;
  if (!row) throw new Error('Similar piece request not found');

  let list: any[] = safeJsonParse(row.history, []);
  if (!Array.isArray(list) || list.length === 0) {
    list = [{
      timestamp: row.created_at || now,
      action: 'Request Submitted',
      actor: row.name || 'Customer',
      notes: 'Customer submitted commission request for this piece.',
    }];
  }

  const nextStatus = update.workflowStatus || row.workflow_status || 'new';
  const actionName = update.workflowStatus === 'payment_pending' ? 'Request Approved — Awaiting Payment'
    : update.workflowStatus === 'rejected' ? 'Request Rejected'
    : update.workflowStatus === 'quote_sent' ? 'Quote & Proposal Sent'
    : update.workflowStatus === 'payment_submitted' ? 'Payment Submitted (Pending Verification)'
    : update.workflowStatus === 'payment_verified' ? 'Payment Verified & In Production'
    : update.workflowStatus === 'in_progress' ? (update.paymentStatus === 'verified' ? 'Payment Verified & In Production' : 'Artwork Progress Updated')
    : update.workflowStatus === 'out_for_delivery' ? 'Out for Delivery'
    : update.workflowStatus === 'completed' ? 'Delivered & Completed'
    : update.expectedCompletionDate !== undefined && !update.workflowStatus ? 'Estimated Completion Time Updated'
    : 'Workflow Updated';

  list.push({
    timestamp: now,
    action: actionName,
    actor: update.actor || 'Owner / Studio Concierge',
    notes: update.note || `Stage updated to: ${nextStatus.replace(/_/g, ' ')}`,
  });

  db.prepare(`
    UPDATE customer_inquiries
    SET workflow_status = COALESCE(?, workflow_status),
        quote_price = COALESCE(?, quote_price),
        artist_name = COALESCE(?, artist_name),
        progress_preview_image = COALESCE(?, progress_preview_image),
        progress_stage = COALESCE(?, progress_stage),
        courier_name = COALESCE(?, courier_name),
        tracking_id = COALESCE(?, tracking_id),
        rejection_reason = COALESCE(?, rejection_reason),
        expected_completion_date = COALESCE(?, expected_completion_date),
        delivery_date = COALESCE(?, delivery_date),
        shipping_name = COALESCE(?, shipping_name),
        shipping_phone = COALESCE(?, shipping_phone),
        shipping_address = COALESCE(?, shipping_address),
        shipping_city = COALESCE(?, shipping_city),
        shipping_state = COALESCE(?, shipping_state),
        shipping_pincode = COALESCE(?, shipping_pincode),
        payment_status = COALESCE(?, payment_status),
        payment_amount = COALESCE(?, payment_amount),
        payment_method = COALESCE(?, payment_method),
        payment_transaction_ref = COALESCE(?, payment_transaction_ref),
        razorpay_order_id = COALESCE(?, razorpay_order_id),
        payment_date = COALESCE(?, payment_date),
        payment_details = COALESCE(?, payment_details),
        history = ?,
        updated_at = ?
    WHERE id = ?
  `).run(
    update.workflowStatus || null,
    update.quotePrice != null ? update.quotePrice : null,
    update.artistName || null,
    update.progressPreviewImage || null,
    update.progressStage || null,
    update.courierName || null,
    update.trackingId || null,
    update.rejectionReason !== undefined ? update.rejectionReason : null,
    update.expectedCompletionDate !== undefined ? update.expectedCompletionDate : null,
    update.deliveryDate !== undefined ? update.deliveryDate : null,
    update.shippingName || null,
    update.shippingPhone || null,
    update.shippingAddress || null,
    update.shippingCity || null,
    update.shippingState || null,
    update.shippingPincode || null,
    update.paymentStatus || null,
    update.paymentAmount != null ? update.paymentAmount : null,
    update.paymentMethod || null,
    update.paymentTransactionRef || null,
    update.razorpayOrderId || null,
    update.paymentDate || null,
    update.paymentDetails ? JSON.stringify(update.paymentDetails) : null,
    JSON.stringify(list),
    now,
    id
  );

  return getInquiryById(id)!;
}

// -------------------------------------------------------------
// Customer Reviews
// -------------------------------------------------------------
export interface CustomerReview {
  id: string;
  targetType: string; // 'artist' | 'product' | 'general'
  targetId?: string;
  targetSlug?: string;
  targetTitle?: string;
  authorName: string;
  authorLocation?: string;
  rating: number;
  reviewText: string;
  photos: string[];
  status: string;
  showOnHomepage?: boolean;
  showOnPage?: boolean;
  createdAt: string;
}

export function mapRowToReview(row: any): CustomerReview {
  return {
    id: row.id,
    targetType: row.target_type,
    targetId: row.target_id || undefined,
    targetSlug: row.target_slug || undefined,
    targetTitle: row.target_title || undefined,
    authorName: row.author_name,
    authorLocation: row.author_location || undefined,
    rating: Number(row.rating),
    reviewText: row.review_text,
    photos: safeJsonParse(row.photos, []),
    status: row.status,
    showOnHomepage: row.show_on_homepage === null || row.show_on_homepage === undefined ? false : Boolean(row.show_on_homepage),
    showOnPage: row.show_on_page === null || row.show_on_page === undefined ? true : Boolean(row.show_on_page),
    createdAt: row.created_at,
  };
}

export function createReview(data: {
  targetType: string;
  targetId?: string;
  targetSlug?: string;
  targetTitle?: string;
  authorName: string;
  authorLocation?: string;
  rating: number;
  reviewText: string;
  photos?: string[];
  status?: string;
  showOnHomepage?: boolean;
  showOnPage?: boolean;
}): CustomerReview {
  const db = getDb();
  const id = `rev_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date().toISOString();
  // Reviews submit to Owner Portal for approval first (Req 18)
  const status = data.status || 'pending';

  db.prepare(`
    INSERT INTO customer_reviews (
      id, target_type, target_id, target_slug, target_title,
      author_name, author_location, rating, review_text, photos,
      status, show_on_homepage, show_on_page, created_at
    ) VALUES (
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?
    )
  `).run(
    id,
    data.targetType,
    data.targetId || null,
    data.targetSlug || null,
    data.targetTitle || null,
    data.authorName.trim(),
    (data.authorLocation || '').trim() || null,
    Math.min(5, Math.max(1, Math.round(Number(data.rating)))),
    data.reviewText.trim(),
    JSON.stringify(data.photos || []),
    status,
    data.showOnHomepage ? 1 : 0,
    data.showOnPage !== false ? 1 : 0,
    now
  );

  return getReviewById(id)!;
}

export function getReviewById(id: string): CustomerReview | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM customer_reviews WHERE id = ?').get(id);
  if (!row) return null;
  return mapRowToReview(row);
}

export function getReviewsForTarget(targetType: string, targetSlug: string): CustomerReview[] {
  const db = getDb();
  const typeList =
    targetType === 'artist' || targetType === 'portrait_artist'
      ? ['artist', 'portrait_artist']
      : [targetType];
  const placeholders = typeList.map(() => '?').join(',');
  const cleanTarget = String(targetSlug || '').trim();
  let matchTokens = [cleanTarget];

  if (targetType === 'artist' || targetType === 'portrait_artist') {
    const artistRow = db.prepare(
      'SELECT id, slug, name FROM artist_profiles WHERE LOWER(TRIM(slug)) = LOWER(?) OR LOWER(TRIM(id)) = LOWER(?)'
    ).get(cleanTarget, cleanTarget) as any;
    if (artistRow) {
      matchTokens = Array.from(
        new Set(
          [artistRow.slug, artistRow.id, artistRow.name]
            .filter((v) => typeof v === 'string' && v.trim().length > 0)
            .map((v) => String(v).trim())
        )
      );
    }
  }

  const tokenPlaceholders = matchTokens.map(() => 'LOWER(?)').join(',');
  const rows = db.prepare(`
    SELECT * FROM customer_reviews
    WHERE target_type IN (${placeholders})
      AND (
        LOWER(TRIM(COALESCE(target_slug, ''))) IN (${tokenPlaceholders})
        OR LOWER(TRIM(COALESCE(target_id, ''))) IN (${tokenPlaceholders})
      )
      AND status = 'published'
      AND (show_on_page = 1 OR show_on_page IS NULL)
    ORDER BY created_at DESC
  `).all(...typeList, ...matchTokens, ...matchTokens);
  return rows.map(mapRowToReview);
}

export function getRecentCustomerReviews(limit: number = 8): CustomerReview[] {
  const db = getDb();
  const rows = db.prepare(`
    SELECT * FROM customer_reviews
    WHERE status = 'published' AND show_on_homepage = 1
    ORDER BY created_at DESC
    LIMIT ?
  `).all(limit);
  return rows.map(mapRowToReview);
}

function recalculateArtistRatingForTarget(targetType?: string, targetSlug?: string, targetId?: string) {
  if (targetType !== 'artist' && targetType !== 'portrait_artist') return;
  const db = getDb();
  const lookupTokens = [targetSlug, targetId]
    .filter((v) => typeof v === 'string' && v.trim().length > 0)
    .map((v) => String(v).trim());
  if (lookupTokens.length === 0) return;

  const placeholders = lookupTokens.map(() => 'LOWER(?)').join(',');
  const artistRow = db.prepare(`
    SELECT id, slug, name FROM artist_profiles
    WHERE LOWER(TRIM(slug)) IN (${placeholders})
       OR LOWER(TRIM(id)) IN (${placeholders})
       OR LOWER(TRIM(name)) IN (${placeholders})
    LIMIT 1
  `).get(...lookupTokens, ...lookupTokens, ...lookupTokens) as any;

  if (!artistRow) return;

  const publishedReviews = getReviewsForTarget('artist', artistRow.slug || artistRow.id);
  const count = publishedReviews.length;
  const avg = count > 0
    ? Math.round((publishedReviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / count) * 10) / 10
    : 0;

  db.prepare(`
    UPDATE artist_profiles
    SET rating = ?, reviews_count = ?, updated_at = ?
    WHERE id = ?
  `).run(avg, count, new Date().toISOString(), artistRow.id);
}

export function publishReview(id: string, destination: 'page' | 'homepage' | 'both'): CustomerReview | null {
  const db = getDb();
  let showOnPage = 1;
  let showOnHomepage = 1;
  if (destination === 'page') {
    showOnPage = 1;
    showOnHomepage = 0;
  } else if (destination === 'homepage') {
    showOnPage = 0;
    showOnHomepage = 1;
  } else {
    showOnPage = 1;
    showOnHomepage = 1;
  }
  db.prepare(`
    UPDATE customer_reviews
    SET status = 'published',
        show_on_page = ?,
        show_on_homepage = ?
    WHERE id = ?
  `).run(showOnPage, showOnHomepage, id);
  const updated = getReviewById(id);
  if (updated) {
    recalculateArtistRatingForTarget(updated.targetType, updated.targetSlug, updated.targetId);
  }
  return updated;
}

export function getAllReviews(statusFilter?: string): CustomerReview[] {
  const db = getDb();
  let query = 'SELECT * FROM customer_reviews';
  const params: any[] = [];
  if (statusFilter && statusFilter !== 'all') {
    query += ' WHERE status = ?';
    params.push(statusFilter);
  }
  query += ' ORDER BY created_at DESC';
  const rows = db.prepare(query).all(...params);
  return rows.map(mapRowToReview);
}

export function toggleReviewHomepage(id: string, showOnHomepage: boolean): CustomerReview | null {
  const db = getDb();
  db.prepare('UPDATE customer_reviews SET show_on_homepage = ? WHERE id = ?').run(showOnHomepage ? 1 : 0, id);
  return getReviewById(id);
}

export function updateReviewStatus(id: string, status: string): CustomerReview | null {
  const db = getDb();
  db.prepare('UPDATE customer_reviews SET status = ? WHERE id = ?').run(status, id);
  const updated = getReviewById(id);
  if (updated) {
    recalculateArtistRatingForTarget(updated.targetType, updated.targetSlug, updated.targetId);
  }
  return updated;
}

export function deleteReview(id: string): boolean {
  const db = getDb();
  const existing = getReviewById(id);
  const info = db.prepare('DELETE FROM customer_reviews WHERE id = ?').run(id);
  const deleted = (info as any)?.changes > 0;
  if (deleted && existing) {
    recalculateArtistRatingForTarget(existing.targetType, existing.targetSlug, existing.targetId);
  }
  return deleted;
}

// -------------------------------------------------------------
// Sequential Unique Order ID & Reference ID Generator
// -------------------------------------------------------------
export type SequencePrefix =
  | 'AV-ORD'
  | 'AV-SHOP'
  | 'AV-ISS'
  | 'AV-PRJ'
  | 'AV-APP'
  | 'AV-SIM'
  | 'AV-INQ'
  | 'AV-CS'
  | 'AV-AS';

const SEQUENCE_SOURCE_MAP: Record<SequencePrefix, { table: string; column: string }> = {
  'AV-ORD': { table: 'custom_portrait_orders', column: 'order_id' },
  'AV-SHOP': { table: 'shop_orders', column: 'order_id' },
  'AV-ISS': { table: 'order_issues', column: 'issue_id' },
  'AV-PRJ': { table: 'project_requests', column: 'request_id' },
  'AV-APP': { table: 'artist_applications', column: 'id' },
  'AV-SIM': { table: 'customer_inquiries', column: 'id' },
  'AV-INQ': { table: 'customer_inquiries', column: 'id' },
  'AV-CS': { table: 'customer_inquiries', column: 'id' },
  'AV-AS': { table: 'customer_inquiries', column: 'id' },
};

export function getNextSequenceId(prefix: SequencePrefix): string {
  const db = getDb();
  const source = SEQUENCE_SOURCE_MAP[prefix];
  let maxExisting = 0;

  if (source) {
    try {
      const existingRows = db
        .prepare(`SELECT ${source.column} AS seq_val FROM ${source.table} WHERE ${source.column} LIKE ?`)
        .all(`${prefix}-%`) as Array<{ seq_val: string }>;
      const regex = new RegExp(`^${prefix}-(\\d+)$`);
      for (const r of existingRows) {
        const m = String(r.seq_val || '').match(regex);
        if (m) {
          const n = parseInt(m[1], 10);
          if (!isNaN(n) && n > maxExisting) maxExisting = n;
        }
      }
    } catch {}
  }

  const counterRow = db
    .prepare('SELECT last_number FROM order_counters WHERE prefix = ?')
    .get(prefix) as { last_number: number } | undefined;
  const nextNum = Math.max(maxExisting, Number(counterRow?.last_number || 0)) + 1;

  db.prepare(`
    INSERT INTO order_counters (prefix, last_number) VALUES (?, ?)
    ON CONFLICT(prefix) DO UPDATE SET last_number = excluded.last_number
  `).run(prefix, nextNum);

  return `${prefix}-${String(nextNum).padStart(5, '0')}`;
}

// -------------------------------------------------------------
// Interfaces & Types for Orders & Issues
// -------------------------------------------------------------
export interface OrderHistoryEntry {
  timestamp: string;
  action: string;
  actor: string;
  notes?: string;
  details?: any;
}

export type CustomPortraitStatus =
  | 'inquiry'
  | 'payment_pending'
  | 'confirmed'
  | 'in_progress'
  | 'review'
  | 'approved_for_dispatch'
  | 'out_for_delivery'
  | 'completed'
  | 'rejected'
  | 'failed';

export interface CustomPortraitOrder {
  id: string;
  orderId: string; // e.g. AV-ORD-00001
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  artistId?: string;
  artistName: string;
  artistSlug?: string;
  title: string;
  medium: string;
  size: string;
  subjects: number;
  orientation?: string;
  frame?: string;
  description?: string;
  referenceImages: string[];
  progressPreviewImage?: string;
  quotedPrice: number;
  approvedPrice?: number;
  approvedAt?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  paymentStatus: 'unpaid' | 'payment_submitted' | 'payment_pending_verification' | 'verified' | 'failed';
  paymentAmount?: number;
  paymentMethod?: string;
  paymentTransactionRef?: string;
  razorpayOrderId?: string;
  paymentDate?: string;
  paymentConfirmedAt?: string;
  paymentDetails?: any;
  shippingName?: string;
  shippingPhone?: string;
  shippingAddress?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingPincode?: string;
  refundStatus: 'none' | 'requested' | 'processing' | 'refunded' | 'rejected';
  refundAmount?: number;
  refundNotes?: string;
  status: CustomPortraitStatus;
  finalOutcome?: 'in_progress' | 'completed' | 'failed' | 'rejected';
  failureReason?: string;
  failureDate?: string;
  expectedCompletionDate?: string;
  courierName?: string;
  trackingId?: string;
  dispatchDate?: string;
  deliveryDate?: string;
  totalTurnaroundDays?: number;
  history: OrderHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export type ShopOrderStatus = 'order_placed' | 'out_for_delivery' | 'completed' | 'failed';

export interface ShopOrder {
  id: string;
  orderId: string; // e.g. AV-SHOP-00001
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city?: string;
  state?: string;
  pincode?: string;
  productId: string;
  productName: string;
  productSlug?: string;
  productImage?: string;
  artistName: string;
  quantity: number;
  itemPrice: number;
  discountAmount: number;
  shippingCharges: number;
  totalAmount: number;
  paymentStatus: 'unpaid' | 'paid' | 'verification_pending' | 'failed';
  paymentMethod?: string;
  paymentTransactionRef?: string;
  razorpayOrderId?: string;
  paymentDate?: string;
  paymentDetails?: any;
  refundStatus: 'none' | 'requested' | 'processing' | 'refunded' | 'rejected';
  refundAmount?: number;
  refundNotes?: string;
  status: ShopOrderStatus;
  courierName?: string;
  trackingId?: string;
  dispatchDate?: string;
  deliveryDate?: string;
  deliveryDurationDays?: number;
  estimatedDeliveryTime?: string;
  failureReason?: string;
  failureDate?: string;
  history: OrderHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderIssue {
  id: string;
  issueId: string; // e.g. AV-ISS-00001
  orderId: string;
  orderType: 'custom_portrait' | 'shop';
  customerName: string;
  customerEmail: string;
  category: string;
  description: string;
  evidenceImages: string[];
  status: 'pending' | 'resolved';
  actionsTaken?: string;
  resolutionNotes?: string;
  resolvedAt?: string;
  resolvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

// -------------------------------------------------------------
// Row Mappers
// -------------------------------------------------------------
export function mapRowToCustomPortraitOrder(row: any): CustomPortraitOrder {
  return {
    id: row.id,
    orderId: row.order_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone || '',
    artistId: row.artist_id || undefined,
    artistName: row.artist_name,
    artistSlug: row.artist_slug || undefined,
    title: row.title,
    medium: row.medium,
    size: row.size,
    subjects: Number(row.subjects || 1),
    orientation: row.orientation || undefined,
    frame: row.frame || undefined,
    description: row.description || '',
    referenceImages: safeJsonParse(row.reference_images, []),
    progressPreviewImage: row.progress_preview_image || undefined,
    quotedPrice: Number(row.quoted_price || 0),
    approvedPrice: row.approved_price != null ? Number(row.approved_price) : undefined,
    approvedAt: row.approved_at || undefined,
    rejectedAt: row.rejected_at || undefined,
    rejectionReason: row.rejection_reason || undefined,
    paymentStatus: row.payment_status || 'unpaid',
    paymentAmount: row.payment_amount != null ? Number(row.payment_amount) : undefined,
    paymentMethod: row.payment_method || undefined,
    paymentTransactionRef: row.payment_transaction_ref || undefined,
    razorpayOrderId: row.razorpay_order_id || undefined,
    paymentDate: row.payment_date || undefined,
    paymentConfirmedAt: row.payment_confirmed_at || undefined,
    paymentDetails: safeJsonParse(row.payment_details, undefined),
    shippingName: row.shipping_name || undefined,
    shippingPhone: row.shipping_phone || undefined,
    shippingAddress: row.shipping_address || undefined,
    shippingCity: row.shipping_city || undefined,
    shippingState: row.shipping_state || undefined,
    shippingPincode: row.shipping_pincode || undefined,
    refundStatus: row.refund_status || 'none',
    refundAmount: row.refund_amount != null ? Number(row.refund_amount) : undefined,
    refundNotes: row.refund_notes || undefined,
    status: row.status,
    finalOutcome: row.final_outcome || undefined,
    failureReason: row.failure_reason || undefined,
    failureDate: row.failure_date || undefined,
    expectedCompletionDate: row.expected_completion_date || undefined,
    courierName: row.courier_name || undefined,
    trackingId: row.tracking_id || undefined,
    dispatchDate: row.dispatch_date || undefined,
    deliveryDate: row.delivery_date || undefined,
    totalTurnaroundDays: row.total_turnaround_days != null ? Number(row.total_turnaround_days) : undefined,
    history: safeJsonParse(row.history, []),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapRowToShopOrder(row: any): ShopOrder {
  return {
    id: row.id,
    orderId: row.order_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone || '',
    shippingAddress: row.shipping_address,
    city: row.city || undefined,
    state: row.state || undefined,
    pincode: row.pincode || undefined,
    productId: row.product_id,
    productName: row.product_name,
    productSlug: row.product_slug || undefined,
    productImage: row.product_image || undefined,
    artistName: row.artist_name,
    quantity: Number(row.quantity || 1),
    itemPrice: Number(row.item_price || 0),
    discountAmount: Number(row.discount_amount || 0),
    shippingCharges: Number(row.shipping_charges || 0),
    totalAmount: Number(row.total_amount || 0),
    paymentStatus: row.payment_status || 'paid',
    paymentMethod: row.payment_method || undefined,
    paymentTransactionRef: row.payment_transaction_ref || undefined,
    razorpayOrderId: row.razorpay_order_id || undefined,
    paymentDate: row.payment_date || undefined,
    paymentDetails: safeJsonParse(row.payment_details, undefined),
    refundStatus: row.refund_status || 'none',
    refundAmount: row.refund_amount != null ? Number(row.refund_amount) : undefined,
    refundNotes: row.refund_notes || undefined,
    status: row.status,
    courierName: row.courier_name || undefined,
    trackingId: row.tracking_id || undefined,
    dispatchDate: row.dispatch_date || undefined,
    deliveryDate: row.delivery_date || undefined,
    deliveryDurationDays: row.delivery_duration_days != null ? Number(row.delivery_duration_days) : undefined,
    estimatedDeliveryTime: row.estimated_delivery_time || undefined,
    failureReason: row.failure_reason || undefined,
    failureDate: row.failure_date || undefined,
    history: safeJsonParse(row.history, []),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapRowToOrderIssue(row: any): OrderIssue {
  return {
    id: row.id,
    issueId: row.issue_id,
    orderId: row.order_id,
    orderType: row.order_type as 'custom_portrait' | 'shop',
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    category: row.category,
    description: row.description,
    evidenceImages: safeJsonParse(row.evidence_images, []),
    status: row.status as 'pending' | 'resolved',
    actionsTaken: row.actions_taken || undefined,
    resolutionNotes: row.resolution_notes || undefined,
    resolvedAt: row.resolved_at || undefined,
    resolvedBy: row.resolved_by || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// -------------------------------------------------------------
// Custom Portrait Orders Queries & Mutations
// -------------------------------------------------------------
export function createCustomPortraitOrder(data: {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  artistId?: string;
  artistName: string;
  artistSlug?: string;
  title: string;
  medium: string;
  size: string;
  subjects?: number;
  orientation?: string;
  frame?: string;
  description?: string;
  referenceImages?: string[];
  quotedPrice?: number;
}): CustomPortraitOrder {
  const db = getDb();
  const id = `cpo_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const orderId = getNextSequenceId('AV-ORD');
  const now = new Date().toISOString();

  const history: OrderHistoryEntry[] = [
    {
      timestamp: now,
      action: 'Inquiry Submitted',
      actor: data.customerName.trim(),
      notes: `Custom portrait requested for artist ${data.artistName} (${data.medium}, ${data.size}).`,
    },
  ];

  db.prepare(`
    INSERT INTO custom_portrait_orders (
      id, order_id, customer_name, customer_email, customer_phone,
      artist_id, artist_name, artist_slug, title, medium, size,
      subjects, orientation, frame, description, reference_images,
      quoted_price, status, history, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, 'inquiry', ?, ?, ?
    )
  `).run(
    id,
    orderId,
    data.customerName.trim(),
    data.customerEmail.trim().toLowerCase(),
    data.customerPhone ? data.customerPhone.trim() : '',
    data.artistId || null,
    data.artistName.trim(),
    data.artistSlug || null,
    data.title.trim(),
    data.medium.trim(),
    data.size.trim(),
    data.subjects || 1,
    data.orientation || null,
    data.frame || null,
    data.description ? data.description.trim() : '',
    JSON.stringify(data.referenceImages || []),
    data.quotedPrice || 0,
    JSON.stringify(history),
    now,
    now
  );

  return getCustomPortraitOrderById(orderId)!;
}

export function getCustomPortraitOrders(filters?: {
  status?: string;
  search?: string;
  customerEmail?: string;
}): CustomPortraitOrder[] {
  const db = getDb();
  let query = 'SELECT * FROM custom_portrait_orders WHERE 1=1';
  const params: any[] = [];

  if (filters?.customerEmail) {
    query += ' AND LOWER(customer_email) = ?';
    params.push(filters.customerEmail.trim().toLowerCase());
  }

  if (filters?.status && filters.status !== 'all') {
    if (filters.status === 'confirmed_register') {
      // Confirmed register: all orders where payment is verified or confirmed
      query += ` AND (payment_status = 'verified' OR status IN ('confirmed', 'in_progress', 'review', 'approved_for_dispatch', 'out_for_delivery', 'completed', 'failed'))`;
    } else if (filters.status === 'ongoing_artwork') {
      query += ` AND status IN ('confirmed', 'in_progress', 'review', 'approved_for_dispatch')`;
    } else {
      query += ' AND status = ?';
      params.push(filters.status);
    }
  }

  if (filters?.search && filters.search.trim()) {
    const s = `%${filters.search.trim().toLowerCase()}%`;
    query += ` AND (LOWER(order_id) LIKE ? OR LOWER(customer_name) LIKE ? OR LOWER(customer_email) LIKE ? OR LOWER(artist_name) LIKE ? OR LOWER(title) LIKE ?)`;
    params.push(s, s, s, s, s);
  }

  query += ' ORDER BY created_at DESC';
  const rows = db.prepare(query).all(...params);
  return rows.map(mapRowToCustomPortraitOrder);
}

export function getCustomPortraitOrderById(idOrOrderId: string): CustomPortraitOrder | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM custom_portrait_orders WHERE id = ? OR order_id = ?').get(idOrOrderId, idOrOrderId);
  if (!row) return null;
  return mapRowToCustomPortraitOrder(row);
}

export function updateCustomPortraitOrder(
  idOrOrderId: string,
  updates: Partial<CustomPortraitOrder>,
  actor: string = 'owner',
  note?: string
): CustomPortraitOrder | null {
  const existing = getCustomPortraitOrderById(idOrOrderId);
  if (!existing) return null;

  const db = getDb();
  const now = new Date().toISOString();
  const history = [...existing.history];

  // Record audit history if an action/status change occurred
  if (note || updates.status || updates.paymentStatus || updates.approvedPrice) {
    let action = 'Order Details Updated';
    if (updates.status && updates.status !== existing.status) {
      action = `Status updated to ${updates.status}`;
    } else if (updates.paymentStatus && updates.paymentStatus !== existing.paymentStatus) {
      action = `Payment status updated to ${updates.paymentStatus}`;
    } else if (updates.approvedPrice && updates.approvedPrice !== existing.approvedPrice) {
      action = `Quote approved at ₹${updates.approvedPrice}`;
    }

    history.push({
      timestamp: now,
      action,
      actor,
      notes: note || undefined,
      details: updates,
    });
  }

  const updated: CustomPortraitOrder = {
    ...existing,
    ...updates,
    history,
    updatedAt: now,
  };

  db.prepare(`
    UPDATE custom_portrait_orders SET
      customer_name = ?,
      customer_email = ?,
      customer_phone = ?,
      artist_id = ?,
      artist_name = ?,
      artist_slug = ?,
      title = ?,
      medium = ?,
      size = ?,
      subjects = ?,
      orientation = ?,
      frame = ?,
      description = ?,
      reference_images = ?,
      progress_preview_image = ?,
      quoted_price = ?,
      approved_price = ?,
      approved_at = ?,
      rejected_at = ?,
      rejection_reason = ?,
      payment_status = ?,
      payment_amount = ?,
      payment_method = ?,
      payment_transaction_ref = ?,
      razorpay_order_id = ?,
      payment_date = ?,
      payment_confirmed_at = ?,
      payment_details = ?,
      shipping_name = ?,
      shipping_phone = ?,
      shipping_address = ?,
      shipping_city = ?,
      shipping_state = ?,
      shipping_pincode = ?,
      refund_status = ?,
      refund_amount = ?,
      refund_notes = ?,
      status = ?,
      final_outcome = ?,
      failure_reason = ?,
      failure_date = ?,
      expected_completion_date = ?,
      courier_name = ?,
      tracking_id = ?,
      dispatch_date = ?,
      delivery_date = ?,
      total_turnaround_days = ?,
      history = ?,
      updated_at = ?
    WHERE id = ? OR order_id = ?
  `).run(
    updated.customerName,
    updated.customerEmail,
    updated.customerPhone || null,
    updated.artistId || null,
    updated.artistName,
    updated.artistSlug || null,
    updated.title,
    updated.medium,
    updated.size,
    updated.subjects,
    updated.orientation || null,
    updated.frame || null,
    updated.description || null,
    JSON.stringify(updated.referenceImages || []),
    updated.progressPreviewImage || null,
    updated.quotedPrice,
    updated.approvedPrice != null ? updated.approvedPrice : null,
    updated.approvedAt || null,
    updated.rejectedAt || null,
    updated.rejectionReason || null,
    updated.paymentStatus,
    updated.paymentAmount != null ? updated.paymentAmount : null,
    updated.paymentMethod || null,
    updated.paymentTransactionRef || null,
    updated.razorpayOrderId || null,
    updated.paymentDate || null,
    updated.paymentConfirmedAt || null,
    updated.paymentDetails ? JSON.stringify(updated.paymentDetails) : null,
    updated.shippingName || null,
    updated.shippingPhone || null,
    updated.shippingAddress || null,
    updated.shippingCity || null,
    updated.shippingState || null,
    updated.shippingPincode || null,
    updated.refundStatus,
    updated.refundAmount != null ? updated.refundAmount : null,
    updated.refundNotes || null,
    updated.status,
    updated.finalOutcome || null,
    updated.failureReason || null,
    updated.failureDate || null,
    updated.expectedCompletionDate || null,
    updated.courierName || null,
    updated.trackingId || null,
    updated.dispatchDate || null,
    updated.deliveryDate || null,
    updated.totalTurnaroundDays != null ? updated.totalTurnaroundDays : null,
    JSON.stringify(updated.history),
    now,
    existing.id,
    existing.orderId
  );

  return getCustomPortraitOrderById(existing.orderId);
}

export function getCustomPortraitStats() {
  const db = getDb();
  const allOrders = db.prepare('SELECT * FROM custom_portrait_orders').all().map(mapRowToCustomPortraitOrder);

  const totalInquiries = allOrders.length;
  const inquiries = allOrders.filter((o) => o.status === 'inquiry').length;
  const paymentPending = allOrders.filter((o) => o.status === 'payment_pending').length;
  const confirmedOrders = allOrders.filter(
    (o) => o.paymentStatus === 'verified' || ['confirmed', 'in_progress', 'review', 'approved_for_dispatch', 'out_for_delivery', 'completed', 'failed'].includes(o.status)
  ).length;
  const ongoingArtwork = allOrders.filter((o) => ['confirmed', 'in_progress', 'review', 'approved_for_dispatch'].includes(o.status)).length;
  const outForDelivery = allOrders.filter((o) => o.status === 'out_for_delivery').length;
  const completed = allOrders.filter((o) => o.status === 'completed').length;
  const rejected = allOrders.filter((o) => o.status === 'rejected').length;
  const failed = allOrders.filter((o) => o.status === 'failed').length;

  const totalRevenue = allOrders
    .filter((o) => o.paymentStatus === 'verified')
    .reduce((sum, o) => sum + (o.paymentAmount || o.approvedPrice || 0), 0);

  return {
    totalInquiries,
    inquiries,
    paymentPending,
    confirmedOrders,
    ongoingArtwork,
    outForDelivery,
    completed,
    rejected,
    failed,
    totalRevenue,
  };
}

// -------------------------------------------------------------
// Shop Orders Queries & Mutations
// -------------------------------------------------------------
export function createShopOrder(data: {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress: string;
  city?: string;
  state?: string;
  pincode?: string;
  productId: string;
  productName: string;
  productSlug?: string;
  productImage?: string;
  artistName: string;
  quantity?: number;
  itemPrice: number;
  discountAmount?: number;
  shippingCharges?: number;
  totalAmount?: number;
  paymentStatus?: 'unpaid' | 'verification_pending' | 'paid' | 'failed';
  paymentMethod?: string;
  paymentTransactionRef?: string;
}): ShopOrder {
  const db = getDb();
  const id = `sho_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const orderId = getNextSequenceId('AV-SHOP');
  const now = new Date().toISOString();

  const qty = data.quantity || 1;
  const total = data.totalAmount != null ? data.totalAmount : (data.itemPrice * qty - (data.discountAmount || 0) + (data.shippingCharges || 0));

  const history: OrderHistoryEntry[] = [
    {
      timestamp: now,
      action: 'Order Placed',
      actor: data.customerName.trim(),
      notes: `Order placed for ${data.productName} (Qty: ${qty}) by ${data.artistName}. Total: ₹${total.toLocaleString('en-IN')}`,
    },
  ];

  db.prepare(`
    INSERT INTO shop_orders (
      id, order_id, customer_name, customer_email, customer_phone,
      shipping_address, city, state, pincode,
      product_id, product_name, product_slug, product_image, artist_name,
      quantity, item_price, discount_amount, shipping_charges, total_amount,
      payment_status, payment_method, payment_transaction_ref, payment_date,
      status, history, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      'order_placed', ?, ?, ?
    )
  `).run(
    id,
    orderId,
    data.customerName.trim(),
    data.customerEmail.trim().toLowerCase(),
    data.customerPhone ? data.customerPhone.trim() : '',
    data.shippingAddress.trim(),
    data.city || null,
    data.state || null,
    data.pincode || null,
    data.productId,
    data.productName.trim(),
    data.productSlug || null,
    data.productImage || null,
    data.artistName.trim(),
    qty,
    data.itemPrice,
    data.discountAmount || 0,
    data.shippingCharges || 0,
    total,
    data.paymentStatus || 'paid',
    data.paymentMethod || 'Online Gateway',
    data.paymentTransactionRef || orderId.replace('AV-SHOP-', 'TXN-SHOP-'),
    now,
    JSON.stringify(history),
    now,
    now
  );

  return getShopOrderById(orderId)!;
}

export function getShopOrders(filters?: {
  status?: string;
  search?: string;
  customerEmail?: string;
}): ShopOrder[] {
  const db = getDb();
  let query = 'SELECT * FROM shop_orders WHERE 1=1';
  const params: any[] = [];

  if (filters?.customerEmail) {
    query += ' AND LOWER(customer_email) = ?';
    params.push(filters.customerEmail.trim().toLowerCase());
  }

  if (filters?.status && filters.status !== 'all') {
    query += ' AND status = ?';
    params.push(filters.status);
  }

  if (filters?.search && filters.search.trim()) {
    const s = `%${filters.search.trim().toLowerCase()}%`;
    query += ` AND (LOWER(order_id) LIKE ? OR LOWER(customer_name) LIKE ? OR LOWER(customer_email) LIKE ? OR LOWER(product_name) LIKE ? OR LOWER(artist_name) LIKE ?)`;
    params.push(s, s, s, s, s);
  }

  query += ' ORDER BY created_at DESC';
  const rows = db.prepare(query).all(...params);
  return rows.map(mapRowToShopOrder);
}

export function getShopOrderById(idOrOrderId: string): ShopOrder | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM shop_orders WHERE id = ? OR order_id = ?').get(idOrOrderId, idOrOrderId);
  if (!row) return null;
  return mapRowToShopOrder(row);
}

export function updateShopOrder(
  idOrOrderId: string,
  updates: Partial<ShopOrder>,
  actor: string = 'owner',
  note?: string
): ShopOrder | null {
  const existing = getShopOrderById(idOrOrderId);
  if (!existing) return null;

  const db = getDb();
  const now = new Date().toISOString();
  const history = [...existing.history];

  if (note || updates.status || updates.refundStatus) {
    let action = 'Shop Order Updated';
    if (updates.status && updates.status !== existing.status) {
      action = `Status changed to ${updates.status}`;
    } else if (updates.refundStatus && updates.refundStatus !== existing.refundStatus) {
      action = `Refund status changed to ${updates.refundStatus}`;
    }

    history.push({
      timestamp: now,
      action,
      actor,
      notes: note || undefined,
      details: updates,
    });
  }

  const updated: ShopOrder = {
    ...existing,
    ...updates,
    history,
    updatedAt: now,
  };

  db.prepare(`
    UPDATE shop_orders SET
      customer_name = ?,
      customer_email = ?,
      customer_phone = ?,
      shipping_address = ?,
      city = ?,
      state = ?,
      pincode = ?,
      product_id = ?,
      product_name = ?,
      product_slug = ?,
      product_image = ?,
      artist_name = ?,
      quantity = ?,
      item_price = ?,
      discount_amount = ?,
      shipping_charges = ?,
      total_amount = ?,
      payment_status = ?,
      payment_method = ?,
      payment_transaction_ref = ?,
      razorpay_order_id = ?,
      payment_date = ?,
      payment_details = ?,
      refund_status = ?,
      refund_amount = ?,
      refund_notes = ?,
      status = ?,
      courier_name = ?,
      tracking_id = ?,
      dispatch_date = ?,
      delivery_date = ?,
      delivery_duration_days = ?,
      estimated_delivery_time = ?,
      failure_reason = ?,
      failure_date = ?,
      history = ?,
      updated_at = ?
    WHERE id = ? OR order_id = ?
  `).run(
    updated.customerName,
    updated.customerEmail,
    updated.customerPhone || null,
    updated.shippingAddress,
    updated.city || null,
    updated.state || null,
    updated.pincode || null,
    updated.productId,
    updated.productName,
    updated.productSlug || null,
    updated.productImage || null,
    updated.artistName,
    updated.quantity,
    updated.itemPrice,
    updated.discountAmount,
    updated.shippingCharges,
    updated.totalAmount,
    updated.paymentStatus,
    updated.paymentMethod || null,
    updated.paymentTransactionRef || null,
    updated.razorpayOrderId || null,
    updated.paymentDate || null,
    updated.paymentDetails ? JSON.stringify(updated.paymentDetails) : null,
    updated.refundStatus,
    updated.refundAmount != null ? updated.refundAmount : null,
    updated.refundNotes || null,
    updated.status,
    updated.courierName || null,
    updated.trackingId || null,
    updated.dispatchDate || null,
    updated.deliveryDate || null,
    updated.deliveryDurationDays != null ? updated.deliveryDurationDays : null,
    updated.estimatedDeliveryTime || null,
    updated.failureReason || null,
    updated.failureDate || null,
    JSON.stringify(updated.history),
    now,
    existing.id,
    existing.orderId
  );

  return getShopOrderById(existing.orderId);
}

export function getShopStats() {
  const db = getDb();
  const allOrders = db.prepare('SELECT * FROM shop_orders').all().map(mapRowToShopOrder);

  const totalOrders = allOrders.length;
  const orderPlaced = allOrders.filter((o) => o.status === 'order_placed').length;
  const outForDelivery = allOrders.filter((o) => o.status === 'out_for_delivery').length;
  const completed = allOrders.filter((o) => o.status === 'completed').length;
  const failed = allOrders.filter((o) => o.status === 'failed').length;

  const totalRevenue = allOrders
    .filter((o) => o.status !== 'failed' && o.refundStatus !== 'refunded')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return {
    totalOrders,
    orderPlaced,
    outForDelivery,
    completed,
    failed,
    totalRevenue,
  };
}

// -------------------------------------------------------------
// Order Issues Queries & Mutations
// -------------------------------------------------------------
export function createOrderIssue(data: {
  orderId: string;
  orderType: 'custom_portrait' | 'shop';
  customerName: string;
  customerEmail: string;
  category: string;
  description: string;
  evidenceImages?: string[];
}): OrderIssue {
  const db = getDb();
  const id = `iss_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const issueId = getNextSequenceId('AV-ISS');
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO order_issues (
      id, issue_id, order_id, order_type, customer_name, customer_email,
      category, description, evidence_images, status, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, 'pending', ?, ?
    )
  `).run(
    id,
    issueId,
    data.orderId.trim(),
    data.orderType,
    data.customerName.trim(),
    data.customerEmail.trim().toLowerCase(),
    data.category.trim(),
    data.description.trim(),
    JSON.stringify(data.evidenceImages || []),
    now,
    now
  );

  return getOrderIssueById(issueId)!;
}

export function getOrderIssues(filters?: {
  status?: string;
  search?: string;
  customerEmail?: string;
  orderId?: string;
}): OrderIssue[] {
  const db = getDb();
  let query = 'SELECT * FROM order_issues WHERE 1=1';
  const params: any[] = [];

  if (filters?.customerEmail) {
    query += ' AND LOWER(customer_email) = ?';
    params.push(filters.customerEmail.trim().toLowerCase());
  }

  if (filters?.orderId) {
    query += ' AND order_id = ?';
    params.push(filters.orderId.trim());
  }

  if (filters?.status && filters.status !== 'all') {
    query += ' AND status = ?';
    params.push(filters.status);
  }

  if (filters?.search && filters.search.trim()) {
    const s = `%${filters.search.trim().toLowerCase()}%`;
    query += ` AND (LOWER(issue_id) LIKE ? OR LOWER(order_id) LIKE ? OR LOWER(customer_name) LIKE ? OR LOWER(description) LIKE ?)`;
    params.push(s, s, s, s);
  }

  query += ' ORDER BY created_at DESC';
  const rows = db.prepare(query).all(...params);
  return rows.map(mapRowToOrderIssue);
}

export function getOrderIssueById(idOrIssueId: string): OrderIssue | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM order_issues WHERE id = ? OR issue_id = ?').get(idOrIssueId, idOrIssueId);
  if (!row) return null;
  return mapRowToOrderIssue(row);
}

export function resolveOrderIssue(
  idOrIssueId: string,
  updates: {
    actionsTaken: string;
    resolutionNotes: string;
    resolvedBy: string;
  }
): OrderIssue | null {
  const existing = getOrderIssueById(idOrIssueId);
  if (!existing) return null;

  const db = getDb();
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE order_issues SET
      status = 'resolved',
      actions_taken = ?,
      resolution_notes = ?,
      resolved_at = ?,
      resolved_by = ?,
      updated_at = ?
    WHERE id = ? OR issue_id = ?
  `).run(
    updates.actionsTaken.trim(),
    updates.resolutionNotes.trim(),
    now,
    updates.resolvedBy.trim(),
    now,
    existing.id,
    existing.issueId
  );

  return getOrderIssueById(existing.issueId);
}

// -------------------------------------------------------------
// Combined Customer Orders Lookup (Role-Based for Customer Portal)
// -------------------------------------------------------------
export function getCustomerOrders(email: string) {
  const normalized = email.trim().toLowerCase();
  const customOrders = getCustomPortraitOrders({ customerEmail: normalized });
  const shopOrders = getShopOrders({ customerEmail: normalized });
  const issues = getOrderIssues({ customerEmail: normalized });
  const projectRequests = getProjectRequestsByEmail(normalized);
  const similarPieceRequests = getSimilarPieceRequests().filter(
    (req) => (req.email || '').trim().toLowerCase() === normalized
  );

  return {
    customerEmail: normalized,
    customOrders,
    shopOrders,
    issues,
    projectRequests,
    similarPieceRequests,
  };
}

// -------------------------------------------------------------
// Initial Orders & Issues Seeding
// -------------------------------------------------------------
function seedInitialOrdersIfEmpty(db: DatabaseSync) {
  const resetLock = db.prepare("SELECT id FROM site_content WHERE id = 'portal_reset_lock'").get();
  if (resetLock) return;

  const customCount = (db.prepare('SELECT COUNT(*) as c FROM custom_portrait_orders').get() as any)?.c || 0;
  const now = new Date();
  const pastDays = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString();
  const futureDays = (d: number) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000).toISOString();

  if (customCount === 0) {
    // Seed 1: Ongoing Artwork (AV-ORD-00001)
    const o1History: OrderHistoryEntry[] = [
      { timestamp: pastDays(7), action: 'Inquiry Submitted', actor: 'Ritu Kapoor', notes: 'Memorial portrait for grandfather vintage photo' },
      { timestamp: pastDays(6), action: 'Quote Approved', actor: 'owner@artisteviva.com', notes: 'Approved at ₹3,200 for 12x18 inch charcoal' },
      { timestamp: pastDays(5), action: 'Payment Verified & Confirmed', actor: 'owner@artisteviva.com', notes: 'Verified ₹3,200 via TXN-UPI-984218' },
      { timestamp: pastDays(3), action: 'Artwork In Progress', actor: 'Ananya Sharma', notes: 'Under-sketch complete, tonal shading ongoing' },
    ];
    db.prepare(`
      INSERT INTO custom_portrait_orders (
        id, order_id, customer_name, customer_email, customer_phone,
        artist_id, artist_name, artist_slug, title, medium, size, subjects,
        orientation, frame, description, reference_images, progress_preview_image,
        quoted_price, approved_price, approved_at, payment_status, payment_amount,
        payment_transaction_ref, payment_date, payment_confirmed_at, status,
        final_outcome, expected_completion_date, history, created_at, updated_at
      ) VALUES (
        'cpo_seed_1', 'AV-ORD-00001', 'Ritu Kapoor', 'ritu.kapoor@example.com', '+91 98765 12345',
        'art_ananya', 'Ananya Sharma', 'ananya-sharma', 'Grandfather Heritage Tribute Portrait',
        'Graphite & Willow Charcoal', '12" × 18"', 1, 'Portrait', 'Stretched Canvas Frame',
        'Please keep the background soft so his face stands out clearly.',
        '["https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80"]',
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
        3200, 3200, ?, 'verified', 3200, 'TXN-UPI-984218', ?, ?, 'in_progress',
        'in_progress', ?, ?, ?, ?
      )
    `).run(
      pastDays(6),
      pastDays(5),
      pastDays(5),
      futureDays(3),
      JSON.stringify(o1History),
      pastDays(7),
      pastDays(3)
    );

    // Seed 2: Customer Inquiry Pending Approval (AV-ORD-00002)
    const o2History: OrderHistoryEntry[] = [
      { timestamp: pastDays(1), action: 'Inquiry Submitted', actor: 'Vikram Sen', notes: 'Couple portrait on linen canvas for 10th anniversary' },
    ];
    db.prepare(`
      INSERT INTO custom_portrait_orders (
        id, order_id, customer_name, customer_email, customer_phone,
        artist_id, artist_name, artist_slug, title, medium, size, subjects,
        orientation, frame, description, reference_images,
        quoted_price, status, final_outcome, history, created_at, updated_at
      ) VALUES (
        'cpo_seed_2', 'AV-ORD-00002', 'Vikram Sen', 'vikram.sen@example.com', '+91 98111 22334',
        'art_rohan', 'Rohan Mehta', 'rohan-mehta', '10th Wedding Anniversary Oil Painting',
        'Oil on Linen Canvas', '16" × 20"', 2, 'Landscape', 'Natural Teakwood Floating Frame',
        'Looking for warm golden tones and rich textured oil impasto.',
        '["https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80"]',
        12500, 'inquiry', 'in_progress', ?, ?, ?
      )
    `).run(
      JSON.stringify(o2History),
      pastDays(1),
      pastDays(1)
    );

    // Seed 3: Order Completed (AV-ORD-00003)
    const o3History: OrderHistoryEntry[] = [
      { timestamp: pastDays(20), action: 'Inquiry Submitted', actor: 'Devika Nair', notes: 'Pet tribute watercolor' },
      { timestamp: pastDays(19), action: 'Quote Approved', actor: 'owner@artisteviva.com', notes: 'Approved at ₹2,400' },
      { timestamp: pastDays(18), action: 'Payment Verified & Confirmed', actor: 'owner@artisteviva.com', notes: 'TXN-NET-551294' },
      { timestamp: pastDays(14), action: 'Dispatched via BlueDart', actor: 'owner@artisteviva.com', notes: 'Tracking: BD-44910293' },
      { timestamp: pastDays(12), action: 'Delivered — Order Completed', actor: 'owner@artisteviva.com', notes: 'Delivered in 8 days' },
    ];
    db.prepare(`
      INSERT INTO custom_portrait_orders (
        id, order_id, customer_name, customer_email, customer_phone,
        artist_id, artist_name, artist_slug, title, medium, size, subjects,
        orientation, description, reference_images, quoted_price, approved_price,
        approved_at, payment_status, payment_amount, payment_transaction_ref,
        payment_date, payment_confirmed_at, status, final_outcome, courier_name,
        tracking_id, dispatch_date, delivery_date, total_turnaround_days,
        history, created_at, updated_at
      ) VALUES (
        'cpo_seed_3', 'AV-ORD-00003', 'Devika Nair', 'devika.nair@example.com', '+91 97777 88899',
        'art_mayank', 'Mayank', 'mayank', 'Golden Retriever Watercolor Portrait',
        'Handmade Watercolor', 'A3 (12" × 16")', 1, 'Portrait',
        'Capturing the joyful eyes of our golden retriever.',
        '["https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80"]',
        2400, 2400, ?, 'verified', 2400, 'TXN-NET-551294', ?, ?, 'completed',
        'completed', 'BlueDart Express', 'BD-44910293', ?, ?, 8, ?, ?, ?
      )
    `).run(
      pastDays(19),
      pastDays(18),
      pastDays(18),
      pastDays(14),
      pastDays(12),
      JSON.stringify(o3History),
      pastDays(20),
      pastDays(12)
    );

    // Seed 4: Payment Pending (AV-ORD-00004)
    const o4History: OrderHistoryEntry[] = [
      { timestamp: pastDays(2), action: 'Inquiry Submitted', actor: 'Aditi Rao', notes: 'Family portrait drawing' },
      { timestamp: pastDays(1), action: 'Quote Approved', actor: 'owner@artisteviva.com', notes: 'Approved at ₹4,800. Awaiting customer payment.' },
    ];
    db.prepare(`
      INSERT INTO custom_portrait_orders (
        id, order_id, customer_name, customer_email, customer_phone,
        artist_id, artist_name, artist_slug, title, medium, size, subjects,
        orientation, description, reference_images, quoted_price, approved_price,
        approved_at, payment_status, status, final_outcome, history, created_at, updated_at
      ) VALUES (
        'cpo_seed_4', 'AV-ORD-00004', 'Aditi Rao', 'aditi.rao@example.com', '+91 96666 55544',
        'art_ananya', 'Ananya Sharma', 'ananya-sharma', '3-Generation Family Heirloom Sketch',
        'Pencil Sketch', 'A2 (16" × 20")', 3, 'Landscape',
        'Combining two separate vintage family pictures into one canvas.',
        '["https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80"]',
        4800, 4800, ?, 'unpaid', 'payment_pending', 'in_progress', ?, ?, ?
      )
    `).run(
      pastDays(1),
      JSON.stringify(o4History),
      pastDays(2),
      pastDays(1)
    );

    // Set counter to 4
    db.prepare(`
      INSERT INTO order_counters (prefix, last_number) VALUES ('AV-ORD', 4)
      ON CONFLICT(prefix) DO UPDATE SET last_number = 4
    `).run();
  }

  // Seed Shop Orders if empty
  const shopCount = (db.prepare('SELECT COUNT(*) as c FROM shop_orders').get() as any)?.c || 0;
  if (shopCount === 0) {
    // Shop 1: Order Placed (AV-SHOP-00001)
    const s1History: OrderHistoryEntry[] = [
      { timestamp: pastDays(1), action: 'Order Placed', actor: 'Ritu Kapoor', notes: 'Customer ordered 1x Serene Buddha Acrylic on Canvas' },
    ];
    db.prepare(`
      INSERT INTO shop_orders (
        id, order_id, customer_name, customer_email, customer_phone,
        shipping_address, city, state, pincode, product_id, product_name,
        product_slug, product_image, artist_name, quantity, item_price,
        total_amount, payment_status, payment_method, payment_transaction_ref,
        payment_date, status, history, created_at, updated_at
      ) VALUES (
        'sho_seed_1', 'AV-SHOP-00001', 'Ritu Kapoor', 'ritu.kapoor@example.com', '+91 98765 12345',
        'Flat 402, Lotus Grandeur, Indiranagar', 'Bengaluru', 'Karnataka', '560038',
        'shop-1', 'Serene Buddha in Meditation', 'serene-buddha-acrylic',
        'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80',
        'Mayank', 1, 4500, 4500, 'paid', 'UPI Instant', 'TXN-UPI-884102', ?,
        'order_placed', ?, ?, ?
      )
    `).run(
      pastDays(1),
      JSON.stringify(s1History),
      pastDays(1),
      pastDays(1)
    );

    // Shop 2: Out for Delivery (AV-SHOP-00002)
    const s2History: OrderHistoryEntry[] = [
      { timestamp: pastDays(4), action: 'Order Placed', actor: 'Vikram Sen', notes: 'Order placed for Golden Temple at Twilight' },
      { timestamp: pastDays(2), action: 'Dispatched via Delhivery', actor: 'owner@artisteviva.com', notes: 'Tracking: DLV-99382104' },
    ];
    db.prepare(`
      INSERT INTO shop_orders (
        id, order_id, customer_name, customer_email, customer_phone,
        shipping_address, city, state, pincode, product_id, product_name,
        product_slug, product_image, artist_name, quantity, item_price,
        total_amount, payment_status, payment_method, payment_transaction_ref,
        payment_date, status, courier_name, tracking_id, dispatch_date,
        history, created_at, updated_at
      ) VALUES (
        'sho_seed_2', 'AV-SHOP-00002', 'Vikram Sen', 'vikram.sen@example.com', '+91 98111 22334',
        'House No. 12, Golf Course Road', 'Gurugram', 'Haryana', '122002',
        'shop-2', 'Golden Temple at Twilight', 'golden-temple-oil',
        'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80',
        'Ananya Sharma', 1, 8200, 8200, 'paid', 'Credit Card', 'TXN-CARD-991204', ?,
        'out_for_delivery', 'Delhivery Surface Pro', 'DLV-99382104', ?,
        ?, ?, ?
      )
    `).run(
      pastDays(4),
      pastDays(2),
      JSON.stringify(s2History),
      pastDays(4),
      pastDays(2)
    );

    // Shop 3: Order Completed (AV-SHOP-00003)
    const s3History: OrderHistoryEntry[] = [
      { timestamp: pastDays(10), action: 'Order Placed', actor: 'Sanya Mirza', notes: 'Ordered Quilled Art Mandala' },
      { timestamp: pastDays(8), action: 'Dispatched via DTDC Express', actor: 'owner@artisteviva.com', notes: 'DTDC-881293' },
      { timestamp: pastDays(6), action: 'Delivered — Order Completed', actor: 'owner@artisteviva.com', notes: 'Successfully delivered' },
    ];
    db.prepare(`
      INSERT INTO shop_orders (
        id, order_id, customer_name, customer_email, customer_phone,
        shipping_address, city, state, pincode, product_id, product_name,
        product_slug, product_image, artist_name, quantity, item_price,
        total_amount, payment_status, payment_method, payment_transaction_ref,
        payment_date, status, courier_name, tracking_id, dispatch_date,
        delivery_date, delivery_duration_days, history, created_at, updated_at
      ) VALUES (
        'sho_seed_3', 'AV-SHOP-00003', 'Sanya Mirza', 'sanya.mirza@example.com', '+91 95555 44433',
        'B-301, Palm Meadows', 'Hyderabad', 'Telangana', '500084',
        'shop-3', 'Handcrafted Quilled Art Mandala', 'quilled-art-mandala',
        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
        'Rohan Mehta', 1, 3500, 3500, 'paid', 'UPI Instant', 'TXN-UPI-449102', ?,
        'completed', 'DTDC Express', 'DTDC-881293', ?, ?, 4, ?, ?, ?
      )
    `).run(
      pastDays(10),
      pastDays(8),
      pastDays(6),
      JSON.stringify(s3History),
      pastDays(10),
      pastDays(6)
    );

    // Set counter to 3
    db.prepare(`
      INSERT INTO order_counters (prefix, last_number) VALUES ('AV-SHOP', 3)
      ON CONFLICT(prefix) DO UPDATE SET last_number = 3
    `).run();
  }

  // Seed Issues if empty
  const issueCount = (db.prepare('SELECT COUNT(*) as c FROM order_issues').get() as any)?.c || 0;
  if (issueCount === 0) {
    db.prepare(`
      INSERT INTO order_issues (
        id, issue_id, order_id, order_type, customer_name, customer_email,
        category, description, evidence_images, status, created_at, updated_at
      ) VALUES (
        'iss_seed_1', 'AV-ISS-00001', 'AV-SHOP-00002', 'shop', 'Vikram Sen', 'vikram.sen@example.com',
        'Delayed Delivery', 'Package tracking has not updated since 48 hours. Please check with Delhivery.',
        '["https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80"]',
        'pending', ?, ?
      )
    `).run(pastDays(1), pastDays(1));

    db.prepare(`
      INSERT INTO order_counters (prefix, last_number) VALUES ('AV-ISS', 1)
      ON CONFLICT(prefix) DO UPDATE SET last_number = 1
    `).run();
  }
}

// -------------------------------------------------------------
// Project Requests ("Let Us Find Your Artist") Functions & Seed
// -------------------------------------------------------------

export interface ArtistProposalItem {
  id: string;
  artistName: string;
  artistProfileLink?: string | null;
  artistPortfolioLink?: string | null;
  quotedPrice: number;
  artworkFinalSize?: string | null;
  estimatedDeliveryTime?: string | null;
  notes?: string | null;
  accepted?: boolean;
}

export interface ProjectRequest {
  id: string;
  requestId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  artworkType: string;
  artworkTypeOther?: string | null;
  description: string;
  preferredSize: string;
  artworkSurface: string;
  artworkSurfaceOther?: string | null;
  referenceImages: string[];
  budgetMin: number;
  budgetMax: number;
  budgetFrom?: number;
  budgetTo?: number;
  requiredCompletionDate: string;
  requiredDate?: string;
  additionalInstructions?: string | null;
  disclaimerAccepted: boolean;
  status: 'new' | 'in_review_by_customer' | 'payment_pending' | 'in_progress' | 'out_for_delivery' | 'completed' | 'rejected';
  rejectionReason?: string | null;
  artistName?: string | null;
  proposalArtistName?: string | null;
  proposalArtistSlug?: string | null;
  artistProfileLink?: string | null;
  proposalProfileLink?: string | null;
  artistPortfolioLink?: string | null;
  proposalPortfolioLink?: string | null;
  quotedPrice?: number | null;
  proposalQuotedPrice?: number | null;
  artworkFinalSize?: string | null;
  proposalArtworkSize?: string | null;
  estimatedDeliveryTime?: string | null;
  proposalDeliveryDays?: string | null;
  proposalDeliveryTime?: string | null;
  paymentMethod?: string | null;
  proposalPaymentMethod?: string | null;
  shippingPartner?: string | null;
  trackingId?: string | null;
  trackingUrl?: string | null;
  trackingLink?: string | null;
  reviewRating?: number | null;
  reviewComment?: string | null;
  reviewedAt?: string | null;
  proposals?: ArtistProposalItem[];
  selectedProposalId?: string | null;
  paymentStatus?: 'pending' | 'payment_submitted' | 'paid' | null;
  paymentAmount?: number | null;
  paymentTransactionRef?: string | null;
  razorpayOrderId?: string | null;
  paymentDate?: string | null;
  paymentDetails?: any;
  shippingName?: string | null;
  shippingPhone?: string | null;
  shippingAddress?: string | null;
  shippingCity?: string | null;
  shippingState?: string | null;
  shippingPincode?: string | null;
  history?: Array<{ timestamp: string; action: string; actor: string; notes?: string }>;
  progressPreviewImage?: string | null;
  progressNotes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export function mapRowToProjectRequest(row: any): ProjectRequest {
  const min = Number(row.budget_min) || 5000;
  const max = Number(row.budget_max) || 5000;
  const reqDate = row.required_completion_date || '';

  let proposals: ArtistProposalItem[] = safeJsonParse(row.proposals, []);
  if (!Array.isArray(proposals)) proposals = [];
  if (proposals.length === 0 && row.artist_name) {
    proposals.push({
      id: 'prop_legacy_1',
      artistName: row.artist_name,
      artistProfileLink: row.artist_profile_link || null,
      artistPortfolioLink: row.artist_portfolio_link || null,
      quotedPrice: row.quoted_price != null ? Number(row.quoted_price) : min,
      artworkFinalSize: row.artwork_final_size || row.preferred_size || null,
      estimatedDeliveryTime: row.estimated_delivery_time || null,
      accepted: !['new', 'rejected'].includes(row.status),
    });
  }

  const selectedProposal = proposals.find((p) => p.accepted || p.id === row.selected_proposal_id) || proposals[0];

  const hist = safeJsonParse(row.history, []);
  const initialHistory = Array.isArray(hist) && hist.length > 0
    ? hist
    : [{
        timestamp: row.created_at,
        action: 'Request Submitted',
        actor: row.customer_name || 'Customer',
        notes: `Custom project inquiry received for ${row.artwork_type} (${row.preferred_size}).`,
      }];

  const paymentStatus = row.payment_status || (
    ['in_progress', 'out_for_delivery', 'completed'].includes(row.status)
      ? 'paid'
      : row.status === 'payment_pending'
      ? 'payment_submitted'
      : 'pending'
  );

  return {
    id: row.id,
    requestId: row.request_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    artworkType: row.artwork_type,
    artworkTypeOther: row.artwork_type_other || null,
    description: row.description,
    preferredSize: row.preferred_size,
    artworkSurface: row.artwork_surface,
    artworkSurfaceOther: row.artwork_surface_other || null,
    referenceImages: safeJsonParse(row.reference_images, []),
    budgetMin: min,
    budgetMax: max,
    budgetFrom: min,
    budgetTo: max,
    requiredCompletionDate: reqDate,
    requiredDate: reqDate,
    additionalInstructions: row.additional_instructions || null,
    disclaimerAccepted: Boolean(row.disclaimer_accepted),
    status: row.status,
    rejectionReason: row.rejection_reason || null,
    artistName: row.artist_name || selectedProposal?.artistName || null,
    proposalArtistName: row.artist_name || selectedProposal?.artistName || null,
    proposalArtistSlug: (() => {
      const link = row.artist_profile_link || selectedProposal?.artistProfileLink || '';
      const m = typeof link === 'string' ? link.match(/\/artists\/([^/?#]+)/) : null;
      return m ? m[1] : null;
    })(),
    artistProfileLink: row.artist_profile_link || selectedProposal?.artistProfileLink || null,
    proposalProfileLink: row.artist_profile_link || selectedProposal?.artistProfileLink || null,
    artistPortfolioLink: row.artist_portfolio_link || selectedProposal?.artistPortfolioLink || null,
    proposalPortfolioLink: row.artist_portfolio_link || selectedProposal?.artistPortfolioLink || null,
    quotedPrice: row.quoted_price != null ? Number(row.quoted_price) : (selectedProposal?.quotedPrice != null ? Number(selectedProposal.quotedPrice) : null),
    proposalQuotedPrice: row.quoted_price != null ? Number(row.quoted_price) : (selectedProposal?.quotedPrice != null ? Number(selectedProposal.quotedPrice) : null),
    artworkFinalSize: row.artwork_final_size || selectedProposal?.artworkFinalSize || null,
    proposalArtworkSize: row.artwork_final_size || selectedProposal?.artworkFinalSize || null,
    estimatedDeliveryTime: row.estimated_delivery_time || selectedProposal?.estimatedDeliveryTime || null,
    proposalDeliveryDays: row.estimated_delivery_time || selectedProposal?.estimatedDeliveryTime || null,
    proposalDeliveryTime: row.estimated_delivery_time || selectedProposal?.estimatedDeliveryTime || null,
    paymentMethod: row.payment_method || null,
    proposalPaymentMethod: row.payment_method || null,
    shippingPartner: row.shipping_partner || null,
    trackingId: row.tracking_id || null,
    trackingUrl: row.tracking_url || null,
    trackingLink: row.tracking_url || null,
    reviewRating: row.review_rating != null ? Number(row.review_rating) : null,
    reviewComment: row.review_comment || null,
    reviewedAt: row.reviewed_at || null,
    proposals: proposals,
    selectedProposalId: row.selected_proposal_id || (selectedProposal?.id || null),
    paymentStatus: paymentStatus,
    paymentAmount: row.payment_amount != null ? Number(row.payment_amount) : null,
    paymentTransactionRef: row.payment_transaction_ref || null,
    razorpayOrderId: row.razorpay_order_id || null,
    paymentDate: row.payment_date || null,
    paymentDetails: safeJsonParse(row.payment_details, null),
    shippingName: row.shipping_name || null,
    shippingPhone: row.shipping_phone || null,
    shippingAddress: row.shipping_address || null,
    shippingCity: row.shipping_city || null,
    shippingState: row.shipping_state || null,
    shippingPincode: row.shipping_pincode || null,
    history: initialHistory,
    progressPreviewImage: row.progress_preview_image || null,
    progressNotes: row.progress_notes || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function seedInitialProjectRequestsIfEmpty(db: DatabaseSync) {
  const resetLock = db.prepare("SELECT id FROM site_content WHERE id = 'portal_reset_lock'").get();
  if (resetLock) return;

  const count = (db.prepare('SELECT COUNT(*) as c FROM project_requests').get() as any)?.c || 0;
  if (count > 0) return;

  const now = new Date();
  const pastDays = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000).toISOString();
  const futureDays = (d: number) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000).toISOString();

  // 1. New Request: AV-PRJ-00001
  db.prepare(`
    INSERT INTO project_requests (
      id, request_id, customer_name, customer_email, customer_phone,
      artwork_type, artwork_type_other, description, preferred_size, artwork_surface, artwork_surface_other,
      reference_images, budget_min, budget_max, required_completion_date, additional_instructions,
      disclaimer_accepted, status, rejection_reason, created_at, updated_at
    ) VALUES (
      'req_seed_1', 'AV-PRJ-00001', 'Ritu Kapoor', 'ritu.kapoor@example.com', '+91 98112 34567',
      'Charcoal & Graphite', NULL,
      'Need an expressive heritage portrait of my grandmother in traditional Bengali saree. Looking for realistic tonal shading and vintage aura from our 1960s black-and-white family photo.',
      'A2 (16.5 × 23.4 inches)', 'Paper', NULL,
      '["https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80"]',
      3500, 5000, ?, 'Please take extra care with the intricate lace saree border.',
      1, 'new', NULL, ?, ?
    )
  `).run(futureDays(15), pastDays(2), pastDays(2));

  // 2. In Progress Request: AV-PRJ-00002
  db.prepare(`
    INSERT INTO project_requests (
      id, request_id, customer_name, customer_email, customer_phone,
      artwork_type, artwork_type_other, description, preferred_size, artwork_surface, artwork_surface_other,
      reference_images, budget_min, budget_max, required_completion_date, additional_instructions,
      disclaimer_accepted, status, rejection_reason,
      artist_name, artist_profile_link, artist_portfolio_link, quoted_price, artwork_final_size,
      estimated_delivery_time, payment_method, created_at, updated_at
    ) VALUES (
      'req_seed_2', 'AV-PRJ-00002', 'Aarav Sharma', 'aarav.sharma@example.com', '+91 98765 43210',
      'Oil', NULL,
      'Vibrant family oil painting on Belgian linen canvas, rich impasto realistic style with warm natural daylight lighting.',
      '24 × 36 inches (A1+)', 'Canvas', NULL,
      '["https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80"]',
      12000, 16000, ?, 'Focus on the expressions and warm smiles.',
      1, 'in_progress', NULL,
      'Rohan Mehta', '/artists/rohan-mehta', 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
      14500, '24 × 36 inches Belgian Linen', '18 Days', 'Escrow / Advance 50%', ?, ?
    )
  `).run(futureDays(20), pastDays(5), pastDays(3));

  // 3. Completed Request: AV-PRJ-00003
  db.prepare(`
    INSERT INTO project_requests (
      id, request_id, customer_name, customer_email, customer_phone,
      artwork_type, artwork_type_other, description, preferred_size, artwork_surface, artwork_surface_other,
      reference_images, budget_min, budget_max, required_completion_date, additional_instructions,
      disclaimer_accepted, status, rejection_reason,
      artist_name, artist_profile_link, artist_portfolio_link, quoted_price, artwork_final_size,
      estimated_delivery_time, payment_method, shipping_partner, tracking_id, tracking_url,
      review_rating, review_comment, reviewed_at, created_at, updated_at
    ) VALUES (
      'req_seed_3', 'AV-PRJ-00003', 'Ritu Kapoor', 'ritu.kapoor@example.com', '+91 98112 34567',
      'Watercolour', NULL,
      'Scenic landscape watercolor of Old Varanasi ghats at sunrise, soft luminous wash with temple silhouettes.',
      'A2 (16.5 × 23.4 inches)', 'Paper', NULL,
      '["https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80"]',
      4000, 6000, ?, 'Include the reflection in the sacred river.',
      1, 'completed', NULL,
      'Priya Patel', '/artists/priya-patel', 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=800&q=80',
      5200, 'A2 Archival 300gsm Cotton Rag Framed', '12 Days', 'Bank Transfer / UPI',
      'Blue Dart Express', 'BD-7749102', 'https://www.bluedart.com/tracking?track=BD-7749102',
      5, 'Stunning artwork! Artiste Viva connected me with Priya and the proposals made it so easy to choose. The delivery arrived in perfect packaging.',
      ?, ?, ?
    )
  `).run(futureDays(10), pastDays(1), pastDays(16), pastDays(1));

  db.prepare(`
    INSERT INTO order_counters (prefix, last_number) VALUES ('AV-PRJ', 3)
    ON CONFLICT(prefix) DO UPDATE SET last_number = 3
  `).run();
}

export function createProjectRequest(data: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  artworkType: string;
  artworkTypeOther?: string | null;
  description: string;
  preferredSize: string;
  artworkSurface: string;
  artworkSurfaceOther?: string | null;
  referenceImages?: string[];
  budgetMin?: number;
  budgetMax?: number;
  budgetFrom?: number;
  budgetTo?: number;
  requiredCompletionDate?: string | null;
  requiredDate?: string | null;
  additionalInstructions?: string | null;
  disclaimerAccepted?: boolean;
  confirmedAccurate?: boolean;
}): ProjectRequest {
  const db = getDb();
  const id = `req_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const requestId = getNextSequenceId('AV-PRJ');
  const now = new Date().toISOString();
  const rawMin = data.budgetMin ?? data.budgetFrom;
  const rawMax = data.budgetMax ?? data.budgetTo;
  const budgetMin = Math.max(5000, Number(rawMin) || 5000);
  const budgetMax = Math.max(budgetMin, Number(rawMax) || budgetMin);
  const refImagesJson = JSON.stringify(data.referenceImages || []);
  const reqDate = data.requiredCompletionDate || data.requiredDate || '';
  const disclaimer = (data.disclaimerAccepted ?? data.confirmedAccurate) !== false ? 1 : 0;

  const initialHistory = JSON.stringify([{
    timestamp: now,
    action: 'Request Submitted',
    actor: data.customerName.trim(),
    notes: `Customer submitted project request for ${data.artworkType.trim()} (${data.preferredSize.trim()}).`,
  }]);

  db.prepare(`
    INSERT INTO project_requests (
      id, request_id, customer_name, customer_email, customer_phone,
      artwork_type, artwork_type_other, description, preferred_size,
      artwork_surface, artwork_surface_other, reference_images,
      budget_min, budget_max, required_completion_date, additional_instructions,
      disclaimer_accepted, status, payment_status, history, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?, ?,
      ?, 'new', 'pending', ?, ?, ?
    )
  `).run(
    id,
    requestId,
    data.customerName.trim(),
    data.customerEmail.trim().toLowerCase(),
    data.customerPhone.trim(),
    data.artworkType.trim(),
    data.artworkTypeOther ? data.artworkTypeOther.trim() : null,
    data.description.trim(),
    data.preferredSize.trim(),
    data.artworkSurface.trim(),
    data.artworkSurfaceOther ? data.artworkSurfaceOther.trim() : null,
    refImagesJson,
    budgetMin,
    budgetMax,
    reqDate,
    data.additionalInstructions ? data.additionalInstructions.trim() : null,
    disclaimer,
    initialHistory,
    now,
    now
  );

  return getProjectRequestById(id)!;
}

export function getAllProjectRequests(statusFilter?: string): ProjectRequest[] {
  const db = getDb();
  let query = 'SELECT * FROM project_requests WHERE 1=1';
  const params: any[] = [];
  if (statusFilter && statusFilter !== 'all') {
    query += ' AND status = ?';
    params.push(statusFilter);
  }
  query += ' ORDER BY created_at DESC';
  const rows = db.prepare(query).all(...params) as any[];
  return rows.map(mapRowToProjectRequest);
}

export function getProjectRequestsByEmail(email: string): ProjectRequest[] {
  const db = getDb();
  const normalized = email.trim().toLowerCase();
  const rows = db.prepare('SELECT * FROM project_requests WHERE LOWER(customer_email) = ? ORDER BY created_at DESC').all(normalized) as any[];
  return rows.map(mapRowToProjectRequest);
}

export function getProjectRequestById(idOrRequestId: string): ProjectRequest | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM project_requests WHERE id = ? OR request_id = ?').get(idOrRequestId, idOrRequestId) as any;
  return row ? mapRowToProjectRequest(row) : null;
}

function appendProjectRequestHistory(
  db: any,
  id: string,
  event: { action: string; actor: string; notes?: string }
) {
  const row = db.prepare('SELECT history, customer_name, created_at FROM project_requests WHERE id = ? OR request_id = ?').get(id, id) as any;
  if (!row) return;
  const now = new Date().toISOString();
  let list: any[] = safeJsonParse(row.history, []);
  if (!Array.isArray(list) || list.length === 0) {
    list = [{
      timestamp: row.created_at || now,
      action: 'Request Submitted',
      actor: row.customer_name || 'Customer',
      notes: 'Custom project inquiry submitted.',
    }];
  }
  list.push({
    timestamp: now,
    action: event.action,
    actor: event.actor,
    notes: event.notes || '',
  });
  db.prepare('UPDATE project_requests SET history = ? WHERE id = ? OR request_id = ?').run(JSON.stringify(list), id, id);
}

export function saveProjectRequestProposals(id: string, proposalsList: Array<{
  id?: string;
  artistName: string;
  artistProfileLink?: string | null;
  artistPortfolioLink?: string | null;
  quotedPrice: number;
  artworkFinalSize?: string | null;
  estimatedDeliveryTime?: string | null;
  notes?: string | null;
}>): ProjectRequest {
  const db = getDb();
  const now = new Date().toISOString();
  const normalizedProposals: ArtistProposalItem[] = proposalsList.map((p, idx) => ({
    id: p.id || `prop_${Date.now()}_${idx}`,
    artistName: p.artistName.trim(),
    artistProfileLink: p.artistProfileLink?.trim() || null,
    artistPortfolioLink: p.artistPortfolioLink?.trim() || null,
    quotedPrice: Number(p.quotedPrice) || 0,
    artworkFinalSize: p.artworkFinalSize?.trim() || null,
    estimatedDeliveryTime: p.estimatedDeliveryTime?.trim() || '14 Days',
    notes: p.notes?.trim() || null,
    accepted: false,
  }));

  const firstProp = normalizedProposals[0];

  db.prepare(`
    UPDATE project_requests
    SET status = 'in_review_by_customer',
        proposals = ?,
        artist_name = ?,
        artist_profile_link = ?,
        artist_portfolio_link = ?,
        quoted_price = ?,
        artwork_final_size = ?,
        estimated_delivery_time = ?,
        updated_at = ?
    WHERE id = ? OR request_id = ?
  `).run(
    JSON.stringify(normalizedProposals),
    firstProp ? firstProp.artistName : null,
    firstProp?.artistProfileLink || null,
    firstProp?.artistPortfolioLink || null,
    firstProp ? firstProp.quotedPrice : null,
    firstProp?.artworkFinalSize || null,
    firstProp?.estimatedDeliveryTime || null,
    now,
    id,
    id
  );

  appendProjectRequestHistory(db, id, {
    action: 'Proposal Sent',
    actor: 'Owner / Studio Concierge',
    notes: `Sent ${normalizedProposals.length} artist proposal(s) to customer.`,
  });

  return getProjectRequestById(id)!;
}

export function acceptProjectRequestProposal(id: string, proposalId: string): ProjectRequest {
  const db = getDb();
  const existing = getProjectRequestById(id);
  if (!existing) throw new Error('Project request not found');
  const proposals = existing.proposals || [];
  const matched = proposals.find((p) => p.id === proposalId) || proposals[0];
  if (!matched) throw new Error('Selected proposal not found');

  const updatedProposals = proposals.map((p) => ({
    ...p,
    accepted: p.id === matched.id,
  }));

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE project_requests
    SET status = 'payment_pending',
        selected_proposal_id = ?,
        proposals = ?,
        artist_name = ?,
        artist_profile_link = ?,
        artist_portfolio_link = ?,
        quoted_price = ?,
        artwork_final_size = ?,
        estimated_delivery_time = ?,
        payment_status = 'pending',
        updated_at = ?
    WHERE id = ? OR request_id = ?
  `).run(
    matched.id,
    JSON.stringify(updatedProposals),
    matched.artistName,
    matched.artistProfileLink || null,
    matched.artistPortfolioLink || null,
    matched.quotedPrice,
    matched.artworkFinalSize || null,
    matched.estimatedDeliveryTime || null,
    now,
    id,
    id
  );

  appendProjectRequestHistory(db, id, {
    action: 'Proposal Accepted',
    actor: existing.customerName || 'Customer',
    notes: `Customer accepted proposal from ${matched.artistName} (₹${Number(matched.quotedPrice).toLocaleString('en-IN')}).`,
  });

  return getProjectRequestById(id)!;
}

export function payProjectRequest(id: string, paymentDetails: {
  paymentMethod?: string;
  transactionRef?: string;
  razorpayOrderId?: string;
  amount?: number;
  paymentDate?: string;
  paymentDetails?: any;
  shippingName?: string;
  shippingPhone?: string;
  shippingAddress?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingPincode?: string;
}): ProjectRequest {
  const db = getDb();
  const now = new Date().toISOString();
  // Req 14: Enforce Payment Verification stage instead of marking directly as paid
  db.prepare(`
    UPDATE project_requests
    SET status = 'payment_pending',
        payment_status = 'payment_submitted',
        payment_method = ?,
        payment_amount = COALESCE(?, payment_amount),
        payment_transaction_ref = COALESCE(?, payment_transaction_ref),
        razorpay_order_id = COALESCE(?, razorpay_order_id),
        payment_date = COALESCE(?, payment_date),
        payment_details = COALESCE(?, payment_details),
        shipping_name = COALESCE(?, shipping_name),
        shipping_phone = COALESCE(?, shipping_phone),
        shipping_address = COALESCE(?, shipping_address),
        shipping_city = COALESCE(?, shipping_city),
        shipping_state = COALESCE(?, shipping_state),
        shipping_pincode = COALESCE(?, shipping_pincode),
        updated_at = ?
    WHERE id = ? OR request_id = ?
  `).run(
    paymentDetails.paymentMethod || 'Razorpay Gateway',
    paymentDetails.amount != null ? paymentDetails.amount : null,
    paymentDetails.transactionRef || null,
    paymentDetails.razorpayOrderId || null,
    paymentDetails.paymentDate || now,
    paymentDetails.paymentDetails ? JSON.stringify(paymentDetails.paymentDetails) : null,
    paymentDetails.shippingName || null,
    paymentDetails.shippingPhone || null,
    paymentDetails.shippingAddress || null,
    paymentDetails.shippingCity || null,
    paymentDetails.shippingState || null,
    paymentDetails.shippingPincode || null,
    now,
    id,
    id
  );

  const existing = getProjectRequestById(id);
  appendProjectRequestHistory(db, id, {
    action: 'Payment Submitted',
    actor: existing?.customerName || 'Customer',
    notes: `Customer submitted payment via ${paymentDetails.paymentMethod || 'UPI / Online Payment'}${paymentDetails.transactionRef ? ` (Ref: ${paymentDetails.transactionRef})` : ''}. Awaiting owner payment verification.`,
  });

  return getProjectRequestById(id)!;
}

export function verifyProjectRequestPayment(id: string, notes?: string): ProjectRequest {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE project_requests
    SET status = 'in_progress',
        payment_status = 'paid',
        updated_at = ?
    WHERE id = ? OR request_id = ?
  `).run(now, id, id);

  appendProjectRequestHistory(db, id, {
    action: 'Payment Verified',
    actor: 'Owner / Studio Concierge',
    notes: notes || 'Payment verified and escrow locked. Commission moved to Ongoing Artwork.',
  });

  return getProjectRequestById(id)!;
}

export function updateProjectRequestProgress(id: string, progress: {
  stage?: string;
  progressPreviewImage?: string;
  estimatedDeliveryTime?: string;
  notes?: string;
  actor?: string;
}): ProjectRequest {
  const db = getDb();
  const now = new Date().toISOString();
  const validStage = progress.stage && ['in_progress', 'review', 'approved_for_dispatch'].includes(progress.stage)
    ? progress.stage
    : 'in_progress';

  db.prepare(`
    UPDATE project_requests
    SET status = ?,
        progress_preview_image = COALESCE(?, progress_preview_image),
        progress_notes = COALESCE(?, progress_notes),
        estimated_delivery_time = COALESCE(?, estimated_delivery_time),
        updated_at = ?
    WHERE id = ? OR request_id = ?
  `).run(
    validStage,
    progress.progressPreviewImage || null,
    progress.notes || null,
    progress.estimatedDeliveryTime ? progress.estimatedDeliveryTime.trim() : null,
    now,
    id,
    id
  );

  appendProjectRequestHistory(db, id, {
    action: 'Artwork Progress Updated',
    actor: progress.actor || 'Artist / Studio Concierge',
    notes: progress.notes || `Artwork stage updated to: ${validStage.replace(/_/g, ' ')}${progress.progressPreviewImage ? ' (New progress photo uploaded)' : ''}.`,
  });

  return getProjectRequestById(id)!;
}

export function acceptProjectRequest(id: string, proposal: {
  artistName: string;
  artistProfileLink?: string | null;
  profileLink?: string | null;
  artistPortfolioLink?: string | null;
  portfolioLink?: string | null;
  quotedPrice: number;
  artworkFinalSize?: string | null;
  artworkSize?: string | null;
  estimatedDeliveryTime?: string | null;
  deliveryTime?: string | null;
  deliveryDays?: string | null;
  paymentMethod?: string | null;
}): ProjectRequest {
  return saveProjectRequestProposals(id, [{
    artistName: proposal.artistName,
    artistProfileLink: proposal.artistProfileLink || proposal.profileLink,
    artistPortfolioLink: proposal.artistPortfolioLink || proposal.portfolioLink,
    quotedPrice: proposal.quotedPrice,
    artworkFinalSize: proposal.artworkFinalSize || proposal.artworkSize,
    estimatedDeliveryTime: proposal.estimatedDeliveryTime || proposal.deliveryTime || proposal.deliveryDays,
  }]);
}

export function rejectProjectRequest(id: string, rejectionReason: string): ProjectRequest {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE project_requests
    SET status = 'rejected',
        rejection_reason = ?,
        updated_at = ?
    WHERE id = ? OR request_id = ?
  `).run(rejectionReason.trim(), now, id, id);

  appendProjectRequestHistory(db, id, {
    action: 'Request Rejected',
    actor: 'Owner / Studio Concierge',
    notes: rejectionReason.trim(),
  });

  return getProjectRequestById(id)!;
}

export function markProjectRequestOutForDelivery(id: string, shipping: {
  shippingPartner: string;
  trackingId: string;
  trackingUrl?: string | null;
  trackingLink?: string | null;
}): ProjectRequest {
  const db = getDb();
  const now = new Date().toISOString();
  const trackUrl = shipping.trackingUrl || shipping.trackingLink || null;
  db.prepare(`
    UPDATE project_requests
    SET status = 'out_for_delivery',
        shipping_partner = ?,
        tracking_id = ?,
        tracking_url = ?,
        updated_at = ?
    WHERE id = ? OR request_id = ?
  `).run(
    shipping.shippingPartner.trim(),
    shipping.trackingId.trim(),
    trackUrl ? trackUrl.trim() : null,
    now,
    id,
    id
  );

  appendProjectRequestHistory(db, id, {
    action: 'Out for Delivery',
    actor: 'Owner / Studio Concierge',
    notes: `Dispatched via ${shipping.shippingPartner.trim()} (Tracking ID: ${shipping.trackingId.trim()}).`,
  });

  return getProjectRequestById(id)!;
}

export function markProjectRequestCompleted(id: string): ProjectRequest {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE project_requests
    SET status = 'completed',
        updated_at = ?
    WHERE id = ? OR request_id = ?
  `).run(now, id, id);

  appendProjectRequestHistory(db, id, {
    action: 'Completed & Delivered',
    actor: 'Courier Partner',
    notes: 'Artwork confirmed delivered to customer doorstep.',
  });

  return getProjectRequestById(id)!;
}

export function updateProjectRequestProposal(id: string, proposal: {
  artistName?: string;
  artistProfileLink?: string | null;
  artistPortfolioLink?: string | null;
  quotedPrice?: number;
  artworkFinalSize?: string | null;
  estimatedDeliveryTime?: string;
  paymentMethod?: string;
}): ProjectRequest {
  const existing = getProjectRequestById(id);
  if (!existing) throw new Error('Project request not found');
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE project_requests
    SET artist_name = COALESCE(?, artist_name),
        artist_profile_link = COALESCE(?, artist_profile_link),
        artist_portfolio_link = COALESCE(?, artist_portfolio_link),
        quoted_price = COALESCE(?, quoted_price),
        artwork_final_size = COALESCE(?, artwork_final_size),
        estimated_delivery_time = COALESCE(?, estimated_delivery_time),
        payment_method = COALESCE(?, payment_method),
        updated_at = ?
    WHERE id = ? OR request_id = ?
  `).run(
    proposal.artistName !== undefined ? proposal.artistName.trim() : null,
    proposal.artistProfileLink !== undefined ? (proposal.artistProfileLink ? proposal.artistProfileLink.trim() : null) : null,
    proposal.artistPortfolioLink !== undefined ? (proposal.artistPortfolioLink ? proposal.artistPortfolioLink.trim() : null) : null,
    proposal.quotedPrice !== undefined ? Number(proposal.quotedPrice) : null,
    proposal.artworkFinalSize !== undefined ? (proposal.artworkFinalSize ? proposal.artworkFinalSize.trim() : null) : null,
    proposal.estimatedDeliveryTime !== undefined ? proposal.estimatedDeliveryTime.trim() : null,
    proposal.paymentMethod !== undefined ? proposal.paymentMethod.trim() : null,
    now,
    id,
    id
  );
  return getProjectRequestById(id)!;
}

export function updateProjectRequestShipping(id: string, shipping: {
  shippingPartner: string;
  trackingId: string;
  trackingUrl?: string | null;
}): ProjectRequest {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE project_requests
    SET shipping_partner = ?,
        tracking_id = ?,
        tracking_url = ?,
        updated_at = ?
    WHERE id = ? OR request_id = ?
  `).run(
    shipping.shippingPartner.trim(),
    shipping.trackingId.trim(),
    shipping.trackingUrl ? shipping.trackingUrl.trim() : null,
    now,
    id,
    id
  );
  return getProjectRequestById(id)!;
}

export function addProjectRequestReview(
  id: string,
  reviewOrRating: { rating: number; comment?: string } | number,
  maybeComment?: string
): ProjectRequest {
  const db = getDb();
  const now = new Date().toISOString();
  let rating = 5;
  let comment = '';
  if (typeof reviewOrRating === 'object' && reviewOrRating !== null) {
    rating = Number(reviewOrRating.rating) || 5;
    comment = reviewOrRating.comment ? reviewOrRating.comment.trim() : '';
  } else {
    rating = Number(reviewOrRating) || 5;
    comment = maybeComment ? maybeComment.trim() : '';
  }

  db.prepare(`
    UPDATE project_requests
    SET review_rating = ?,
        review_comment = ?,
        reviewed_at = ?,
        updated_at = ?
    WHERE id = ? OR request_id = ?
  `).run(
    Math.min(5, Math.max(1, rating)),
    comment,
    now,
    now,
    id,
    id
  );
  return getProjectRequestById(id)!;
}

export function getProjectRequestStats() {
  const db = getDb();
  const rows = db.prepare('SELECT status, COUNT(*) as count FROM project_requests GROUP BY status').all() as { status: string; count: number }[];
  const stats = {
    total: 0,
    new: 0,
    inReviewByCustomer: 0,
    in_review_by_customer: 0,
    paymentPending: 0,
    payment_pending: 0,
    inProgress: 0,
    in_progress: 0,
    outForDelivery: 0,
    out_for_delivery: 0,
    completed: 0,
    rejected: 0,
  };
  for (const r of rows) {
    stats.total += r.count;
    if (r.status === 'new') stats.new = r.count;
    else if (r.status === 'in_review_by_customer') {
      stats.inReviewByCustomer = r.count;
      stats.in_review_by_customer = r.count;
    } else if (r.status === 'payment_pending') {
      stats.paymentPending = r.count;
      stats.payment_pending = r.count;
    } else if (r.status === 'in_progress') {
      stats.inProgress = r.count;
      stats.in_progress = r.count;
    } else if (r.status === 'out_for_delivery') {
      stats.outForDelivery = r.count;
      stats.out_for_delivery = r.count;
    } else if (r.status === 'completed') {
      stats.completed = r.count;
    } else if (r.status === 'rejected') {
      stats.rejected = r.count;
    }
  }
  return stats;
}

// ==========================================
// SHOP READY ARTISANS & PRODUCTS MANAGEMENT
// ==========================================

export function getAllShopArtisans(statusFilter?: string): any[] {
  const db = getDb();
  let query = 'SELECT * FROM shop_artisans WHERE 1=1';
  const params: any[] = [];
  if (statusFilter && statusFilter !== 'all') {
    query += ' AND status = ?';
    params.push(statusFilter);
  }
  query += ' ORDER BY updated_at DESC, name ASC';
  const rows = db.prepare(query).all(...params) as any[];
  return rows.map(mapRowToShopArtisan);
}

export function getShopArtisanById(id: string): any | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM shop_artisans WHERE id = ? OR slug = ?').get(id, id);
  return mapRowToShopArtisan(row);
}

export function getShopArtisanBySlug(slug: string): any | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM shop_artisans WHERE slug = ?').get(slug);
  return mapRowToShopArtisan(row);
}

export function createShopArtisan(data: any): any {
  const db = getDb();
  const now = new Date().toISOString();
  const id = data.id || `artisan_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const baseSlug = generateSlug(data.slug || data.name || 'artisan');

  let uniqueSlug = baseSlug;
  let counter = 1;
  while (db.prepare('SELECT id FROM shop_artisans WHERE slug = ?').get(uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter++}`;
  }

  const insertStmt = db.prepare(`
    INSERT INTO shop_artisans (
      id, slug, name, avatar, cover_image, city, state, art_style_name,
      bio, portfolio_images, status, application_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const portfolioImages = Array.isArray(data.portfolioImages)
    ? data.portfolioImages
    : Array.isArray(data.portfolio)
    ? data.portfolio
    : [];

  insertStmt.run(
    id,
    uniqueSlug,
    data.name?.trim() || 'Unnamed Artisan',
    data.avatar || '/logo.png',
    data.coverImage || data.avatar || '/logo.png',
    data.city?.trim() || 'India',
    data.state?.trim() || '',
    data.artStyleName?.trim() || 'Fine Art',
    data.bio?.trim() || '',
    JSON.stringify(portfolioImages),
    data.status || 'published',
    data.applicationId || null,
    now,
    now
  );

  return getShopArtisanById(id);
}

export function updateShopArtisan(id: string, data: any): any {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM shop_artisans WHERE id = ?').get(id) as any;
  if (!existing) return null;

  const now = new Date().toISOString();
  let slug = data.slug ? generateSlug(data.slug) : existing.slug;
  if (slug !== existing.slug) {
    let uniqueSlug = slug;
    let counter = 1;
    while (db.prepare('SELECT id FROM shop_artisans WHERE slug = ? AND id != ?').get(uniqueSlug, id)) {
      uniqueSlug = `${slug}-${counter++}`;
    }
    slug = uniqueSlug;
  }

  db.prepare(`
    UPDATE shop_artisans SET
      slug = ?,
      name = ?,
      avatar = ?,
      cover_image = ?,
      city = ?,
      state = ?,
      art_style_name = ?,
      bio = ?,
      portfolio_images = ?,
      status = ?,
      application_id = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    slug,
    data.name !== undefined ? data.name.trim() : existing.name,
    data.avatar !== undefined ? data.avatar : existing.avatar,
    data.coverImage !== undefined ? data.coverImage : existing.cover_image,
    data.city !== undefined ? data.city.trim() : existing.city,
    data.state !== undefined ? data.state.trim() : existing.state,
    data.artStyleName !== undefined ? data.artStyleName.trim() : existing.art_style_name,
    data.bio !== undefined ? data.bio.trim() : existing.bio,
    data.portfolioImages !== undefined ? JSON.stringify(data.portfolioImages) : existing.portfolio_images,
    data.status !== undefined ? data.status : existing.status,
    data.applicationId !== undefined ? (data.applicationId || null) : existing.application_id,
    now,
    id
  );

  return getShopArtisanById(id);
}

export function deleteShopArtisan(id: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM shop_products WHERE artisan_id = ?').run(id);
  db.prepare('DELETE FROM shop_artisans WHERE id = ?').run(id);
  return true;
}

export function getAllShopProducts(filters?: { status?: string; artisanId?: string; inStockOnly?: boolean }): any[] {
  const db = getDb();
  let query = `
    SELECT p.*, a.name AS joined_artisan_name, a.slug AS joined_artisan_slug,
           a.city AS joined_artisan_city, a.state AS joined_artisan_state
    FROM shop_products p
    LEFT JOIN shop_artisans a ON p.artisan_id = a.id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (filters?.status && filters.status !== 'all') {
    query += ' AND p.status = ?';
    params.push(filters.status);
  }
  if (filters?.artisanId && filters.artisanId !== 'all') {
    query += ' AND p.artisan_id = ?';
    params.push(filters.artisanId);
  }
  if (filters?.inStockOnly) {
    query += ' AND p.is_out_of_stock = 0';
  }

  query += ' ORDER BY p.created_at DESC';
  const rows = db.prepare(query).all(...params) as any[];
  const statsMap = getPublishedReviewStatsMap(['product']);
  return rows.map((r) => attachDynamicProductRating(mapRowToShopProduct(r), statsMap));
}

export function getShopProductById(id: string): any | null {
  const db = getDb();
  const row = db
    .prepare(`
      SELECT p.*, a.name AS joined_artisan_name, a.slug AS joined_artisan_slug,
             a.city AS joined_artisan_city, a.state AS joined_artisan_state
      FROM shop_products p
      LEFT JOIN shop_artisans a ON p.artisan_id = a.id
      WHERE p.id = ? OR p.slug = ?
    `)
    .get(id, id);
  return attachDynamicProductRating(mapRowToShopProduct(row));
}

export function getShopProductBySlug(slug: string): any | null {
  const db = getDb();
  const row = db
    .prepare(`
      SELECT p.*, a.name AS joined_artisan_name, a.slug AS joined_artisan_slug,
             a.city AS joined_artisan_city, a.state AS joined_artisan_state
      FROM shop_products p
      LEFT JOIN shop_artisans a ON p.artisan_id = a.id
      WHERE p.slug = ?
    `)
    .get(slug);
  return attachDynamicProductRating(mapRowToShopProduct(row));
}

export function createOwnerNotificationLog(data: {
  eventType: string;
  referenceId?: string;
  title: string;
  recipientEmail: string;
  status: string;
  provider?: string;
  error?: string;
  payload?: any;
}) {
  const db = getDb();
  const id = `nlog_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO owner_notification_logs (
      id, event_type, reference_id, title, recipient_email, status, provider, error, payload, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    data.eventType,
    data.referenceId || null,
    data.title,
    data.recipientEmail,
    data.status,
    data.provider || null,
    data.error || null,
    data.payload ? JSON.stringify(data.payload) : null,
    now
  );
  return id;
}

export function createShopProduct(data: any): any {
  const db = getDb();
  const now = new Date().toISOString();
  const id = data.id || `prod_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const baseSlug = generateSlug(data.slug || data.title || 'product');

  let uniqueSlug = baseSlug;
  let counter = 1;
  while (db.prepare('SELECT id FROM shop_products WHERE slug = ?').get(uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter++}`;
  }

  const price = Number(data.price) || 0;
  let resolvedArtisanName = data.artisanName?.trim() || '';
  if (!resolvedArtisanName && data.artisanId) {
    const artisanRow = db.prepare('SELECT name FROM shop_artisans WHERE id = ?').get(data.artisanId) as any;
    if (artisanRow?.name) {
      resolvedArtisanName = artisanRow.name;
    }
  }
  const packagingInput = data.packagingDetails?.trim() || data.packagingStandard?.trim() || 'Secure packaging';

  const acceptsMadeToOrder =
    data.acceptsMadeToOrder === false ||
    data.acceptsMadeToOrder === 0 ||
    data.takesMadeToOrderCommissions === 'No' ||
    data.acceptsMadeToOrderCommissions === false
      ? 0
      : 1;

  const insertStmt = db.prepare(`
    INSERT INTO shop_products (
      id, slug, title, artisan_id, artisan_name, art_style_name, category,
      price, formatted_price, images, medium, dimensions, stock, is_out_of_stock,
      accepts_made_to_order, dispatch_days, description, packaging_details, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertStmt.run(
    id,
    uniqueSlug,
    data.title?.trim() || 'Untitled Artwork',
    data.artisanId || null,
    resolvedArtisanName || 'Artisan',
    data.artStyleName?.trim() || data.category || 'Handmade Fine Art',
    data.category || data.artStyleName || 'All Works',
    price,
    `₹${price.toLocaleString()}`,
    JSON.stringify(Array.isArray(data.images) ? data.images : []),
    data.medium?.trim() || 'Handmade materials',
    data.dimensions?.trim() || 'Standard',
    Number(data.stock) || 1,
    data.isOutOfStock ? 1 : 0,
    acceptsMadeToOrder,
    Number(data.dispatchDays) || 3,
    data.description?.trim() || '',
    packagingInput,
    data.status || 'published',
    now,
    now
  );

  return getShopProductById(id);
}

export function updateShopProduct(id: string, data: any): any {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM shop_products WHERE id = ?').get(id) as any;
  if (!existing) return null;

  const now = new Date().toISOString();
  let slug = data.slug ? generateSlug(data.slug) : existing.slug;
  if (slug !== existing.slug) {
    let uniqueSlug = slug;
    let counter = 1;
    while (db.prepare('SELECT id FROM shop_products WHERE slug = ? AND id != ?').get(uniqueSlug, id)) {
      uniqueSlug = `${slug}-${counter++}`;
    }
    slug = uniqueSlug;
  }

  const price = data.price !== undefined ? Number(data.price) : existing.price;

  let nextArtisanName = data.artisanName !== undefined ? data.artisanName.trim() : existing.artisan_name;
  if (data.artisanId !== undefined && data.artisanName === undefined && data.artisanId !== existing.artisan_id) {
    const artisanRow = db.prepare('SELECT name FROM shop_artisans WHERE id = ?').get(data.artisanId) as any;
    if (artisanRow?.name) {
      nextArtisanName = artisanRow.name;
    }
  }
  const nextPackaging =
    data.packagingDetails !== undefined
      ? data.packagingDetails.trim()
      : data.packagingStandard !== undefined
      ? data.packagingStandard.trim()
      : existing.packaging_details;

  db.prepare(`
    UPDATE shop_products SET
      slug = ?,
      title = ?,
      artisan_id = ?,
      artisan_name = ?,
      art_style_name = ?,
      category = ?,
      price = ?,
      formatted_price = ?,
      images = ?,
      medium = ?,
      dimensions = ?,
      stock = ?,
      is_out_of_stock = ?,
      accepts_made_to_order = ?,
      dispatch_days = ?,
      description = ?,
      packaging_details = ?,
      status = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    slug,
    data.title !== undefined ? data.title.trim() : existing.title,
    data.artisanId !== undefined ? data.artisanId : existing.artisan_id,
    nextArtisanName,
    data.artStyleName !== undefined ? data.artStyleName.trim() : existing.art_style_name,
    data.category !== undefined ? data.category : existing.category,
    price,
    `₹${price.toLocaleString()}`,
    data.images !== undefined ? JSON.stringify(data.images) : existing.images,
    data.medium !== undefined ? data.medium.trim() : existing.medium,
    data.dimensions !== undefined ? data.dimensions.trim() : existing.dimensions,
    data.stock !== undefined ? Number(data.stock) : existing.stock,
    data.isOutOfStock !== undefined ? (data.isOutOfStock ? 1 : 0) : existing.is_out_of_stock,
    data.acceptsMadeToOrder !== undefined
      ? (data.acceptsMadeToOrder ? 1 : 0)
      : existing.accepts_made_to_order ?? 1,
    data.dispatchDays !== undefined ? Number(data.dispatchDays) : existing.dispatch_days,
    data.description !== undefined ? data.description.trim() : existing.description,
    nextPackaging,
    data.status !== undefined ? data.status : existing.status,
    now,
    id
  );

  return getShopProductById(id);
}

export function toggleShopProductStock(id: string, isOutOfStock: boolean): any {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE shop_products 
    SET is_out_of_stock = ?, updated_at = ? 
    WHERE id = ?
  `).run(isOutOfStock ? 1 : 0, now, id);
  return getShopProductById(id);
}

export function deleteShopProduct(id: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM shop_products WHERE id = ?').run(id);
  return true;
}

// =========================================================================
// HOMEPAGE & HERO CONTENT MANAGEMENT (OWNER PORTAL CONTROL)
// =========================================================================

export const DEFAULT_HOMEPAGE_CONTENT = {
  hero: {
    badgeScript: "curated atelier",
    mainBrandTitle: "ARTISTE VIVA",
    statusLine: "Handmade Art / Custom Portraits / Shop Original Art",
    headline: "Commission custom handmade portraits and discover authentic fine art from master Indian artisans.",
    heroCards: [
      {
        id: "hero-1",
        image: "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=1400&q=85",
        title: "Grandfather Legacy Study",
      },
      {
        id: "hero-2",
        image: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1400&q=85",
        title: "Charcoal & Graphite Legacy Study",
      },
      {
        id: "hero-3",
        image: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1400&q=85",
        title: "Museum Oil Realism",
      },
    ],
    stickers: {
      tl: "100% HANDMADE",
      tr: "VERIFIED ARTISTS",
      bl: "CUSTOM COMMISSIONS",
      br: "MUSEUM QUALITY",
    },
    leftArtist: {
      artistSlug: "ananya-sharma",
      customImageUrl: "",
      customName: "Ananya S.",
      customRole: "Master Portraitist",
    },
    rightArtist: {
      artistSlug: "rohan-mehta",
      customImageUrl: "",
      customName: "Rohan M.",
      customRole: "Oil & Charcoal Realist",
    },
    floatingAvatars: [
      {
        id: "avatar_left",
        position: "left-center",
        artistSlug: "ananya-sharma",
        customImageUrl: "",
        customName: "Ananya S.",
        customRole: "Master Portraitist",
        ringColor: "#F97316",
      },
      {
        id: "avatar_right",
        position: "right-center",
        artistSlug: "rohan-mehta",
        customImageUrl: "",
        customName: "Rohan M.",
        customRole: "Oil & Charcoal Realist",
        ringColor: "#F97316",
      },
    ],
    heroCard: {
      title: "Grandfather Legacy Study",
      artist: "Ananya Sharma",
      artistSlug: "ananya-sharma",
      city: "Delhi NCR",
      medium: "Charcoal & Graphite on Archival Cotton",
      price: "From ₹1,800",
      turnaround: "5–7 Days Delivery",
      badge: "Bespoke Heirloom",
      image: "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=1200&q=80",
      companion1: {
        title: "Hand-Drawn Charcoal",
        subtitle: "Vintage photo to heirloom",
        pill: "100% Free Revisions",
      },
      companion2: {
        title: "300gsm Cotton Rag",
        subtitle: "Museum archival framing",
        pill: "AV Certified",
      },
    },
    ctaText: "COMMISSION AN ARTIST",
    ctaLink: "/commissions/portrait-artists",
  },
  about: {
    marginNote: "about our atelier",
    boxTitle: "about artiste viva",
    headline: "ABOUT",
    curatorName: "ARTISTE VIVA",
    polaroidYear: "EST. 2024",
    polaroidImage: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80",
    bioCursive: "We are an independent fine art atelier dedicated to bringing genuine, handmade artistry into your home. ✨ Every brushstroke, pencil shade, and canvas is crafted with care by master artisans across India. 🎨",
    bioBody1: "Artiste Viva was founded to protect and celebrate the irreplaceable beauty of handmade artistry in an age dominated by digital prints and automated filters. We believe that true art cannot be replicated by algorithms—it lives in the deliberate stroke of an oil brush, the delicate smudge of charcoal, the texture of heavy cotton paper, and the personal story shared between client and creator.",
    bioBody2: "We work directly with vetted portraitists, traditional miniature painters, and contemporary sculptors across India. From initial consultation and reference composition to custom framing and doorstep delivery, our studio ensures complete transparency, milestone approvals, and museum-grade archival longevity for every piece.",
    storyNote1: {
      title: "100% Handcrafted by Real Artists",
      text: "Before any paint touches canvas, we ensure every commission is created entirely by hand. No AI generators, no synthetic print overlays, and no shortcuts—only pure pigment, deliberate brushwork, and genuine artisan craft.",
      annotation: "real brushwork, no shortcuts.",
    },
    storyNote2: {
      title: "Archival Quality Built to Last",
      text: "Fine art should endure for generations. We exclusively use acid-free 300gsm cotton rag papers, premium Belgian linen canvas, and non-yellowing protective varnishes so your heirloom portrait remains radiant over decades.",
      annotation: "museum grade & acid free!",
    },
    storyNote3: {
      title: "Fair Patronage & Direct Trust",
      text: "Our artists receive fair, dignified compensation and milestone-based escrow protection. Every commission directly sustains independent Indian artists, keeping traditional fine art traditions alive and thriving.",
      annotation: "empowering Indian artisans.",
    },
    workItems: [
      {
        role: "Custom Portrait Atelier & Private Commissions",
        company: "Artiste Viva Studio",
        period: "2024 TO PRESENT",
      },
      {
        role: "Curated Original Fine Art Gallery",
        company: "Master Artisan Showcase",
        period: "2024",
      },
      {
        role: "Artisan Empowerment & Escrow Verification",
        company: "Collector Trust Initiative",
        period: "EST. 2024",
      },
    ],
    leftPolaroid: {
      artistSlug: "ananya-sharma",
      customImageUrl: "",
      caption: "master artist studio",
    },
    rightPolaroid: {
      customImageUrl: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=600&q=80",
      caption: "artisan workspace",
    },
    ticketBadges: [
      { label: "Master Portraiture", icon: "🎨", color: "amber" },
      { label: "Charcoal & Oils", icon: "🖼️", color: "emerald" },
      { label: "Pebble Relief", icon: "🪨", color: "pink" },
      { label: "Handmade Décor", icon: "🏺", color: "blue" },
    ],
    storyText: "We are an independent fine art atelier dedicated to bringing genuine, handmade artistry into your home. ✨ Every brushstroke, pencil shade, and canvas is crafted with care by master artisans across India. 🎨",
  },
  pathways: {
    p1Title: "Commission Custom Art",
    p1Subtitle: "Work one-on-one with professional charcoal and oil portrait artists. Share your favorite photos to create personalized portraits for anniversaries, family milestones, and meaningful gifts.",
    p1DateStamp: "CUSTOM ORDERS • MADE TO ORDER",
    p1PriceTag: "Starting at ₹1,800",
    p1ImageUrl: "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=1000&q=80",
    p1CtaText: "COMMISSION AN ARTIST",
    p1CtaLink: "/commissions/portrait-artists",
    p2Title: "Shop Original Artwork",
    p2Subtitle: "Explore original artwork and handcrafted pieces made by certified artisans across India. Each piece is signed, verified for authenticity, and ready for secure doorstep delivery.",
    p2DateStamp: "ORIGINAL ART • READY TO SHIP",
    p2Badge: "Verified Authentic",
    p2ImageUrl: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1000&q=80",
    p2CtaText: "EXPLORE GALLERY SHOP",
    p2CtaLink: "/shop",
  },
  letsTalk: {
    headline: "LET'S TALK",
    subheading: "Have questions about commissioning custom artwork, artist collaborations, or your order? We are here to help.",
    cardPrompt: "ready to create something memorable?",
    cardTitle: "CONTACT US",
    ctaText: "SEND A MESSAGE",
    ctaLink: "/contact",
    stickyNote: {
      author: "Customer Support & Atelier Care",
      text: "We guide you from photo selection to final delivery. Every custom artwork includes preview approvals before dispatch.",
      avatar: "",
      pill: "Support 7 Days",
    },
  },
  artStyles: [
    {
      id: "watercolour",
      name: "Watercolour",
      tagline: "Fluid, luminous pigments with delicate transparent washes",
      image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80",
      keywords: ["watercol"],
    },
    {
      id: "acrylic",
      name: "Acrylic",
      tagline: "Vibrant hues, modern textures, and bold layered brushwork",
      image: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=1200&q=80",
      keywords: ["acrylic"],
    },
    {
      id: "oil",
      name: "Oil",
      tagline: "Timeless rich impasto, museum depth, and heirloom longevity",
      image: "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1200&q=80",
      keywords: ["oil"],
    },
    {
      id: "pencil",
      name: "Pencil",
      tagline: "Hyper-detailed graphite sketches, fine cross-hatching and subtle shading",
      image: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=80",
      keywords: ["pencil", "graphite", "sketch"],
    },
    {
      id: "charcoal",
      name: "Charcoal",
      tagline: "Dramatic monochromatic contrast, rich darks, and velvety legacy textures",
      image: "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=1200&q=80",
      keywords: ["charcoal"],
    },
    {
      id: "unique",
      name: "Unique",
      tagline: "Supari carving, prick relief, crochet miniatures, and mixed tactile media",
      image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
      keywords: ["mixed media", "supari", "pebble", "prick", "crochet", "ceramic", "wood", "sculpture", "ink", "unique"],
    },
  ],
};

export function getHomepageContent(): any {
  const db = getDb();
  let content = JSON.parse(JSON.stringify(DEFAULT_HOMEPAGE_CONTENT));
  try {
    const row = db.prepare('SELECT content FROM site_content WHERE id = ?').get('homepage') as { content: string } | undefined;
    if (row && row.content) {
      const parsed = JSON.parse(row.content);
      content = {
        hero: {
          ...DEFAULT_HOMEPAGE_CONTENT.hero,
          ...(parsed.hero || {}),
          stickers: {
            ...DEFAULT_HOMEPAGE_CONTENT.hero.stickers,
            ...(parsed.hero?.stickers || {}),
          },
          leftArtist: {
            ...DEFAULT_HOMEPAGE_CONTENT.hero.leftArtist,
            ...(parsed.hero?.leftArtist || {}),
          },
          rightArtist: {
            ...DEFAULT_HOMEPAGE_CONTENT.hero.rightArtist,
            ...(parsed.hero?.rightArtist || {}),
          },
          floatingAvatars: Array.isArray(parsed.hero?.floatingAvatars)
            ? parsed.hero.floatingAvatars
            : (DEFAULT_HOMEPAGE_CONTENT.hero.floatingAvatars || []),
          heroCards: Array.isArray(parsed.hero?.heroCards) && parsed.hero.heroCards.length > 0
            ? parsed.hero.heroCards
            : DEFAULT_HOMEPAGE_CONTENT.hero.heroCards,
          heroCard: {
            ...DEFAULT_HOMEPAGE_CONTENT.hero.heroCard,
            ...(parsed.hero?.heroCard || {}),
            companion1: {
              ...DEFAULT_HOMEPAGE_CONTENT.hero.heroCard.companion1,
              ...(parsed.hero?.heroCard?.companion1 || {}),
            },
            companion2: {
              ...DEFAULT_HOMEPAGE_CONTENT.hero.heroCard.companion2,
              ...(parsed.hero?.heroCard?.companion2 || {}),
            },
          },
        },
        about: {
          ...DEFAULT_HOMEPAGE_CONTENT.about,
          ...(parsed.about || {}),
          storyNote1: {
            ...DEFAULT_HOMEPAGE_CONTENT.about.storyNote1,
            ...(parsed.about?.storyNote1 || {}),
          },
          storyNote2: {
            ...DEFAULT_HOMEPAGE_CONTENT.about.storyNote2,
            ...(parsed.about?.storyNote2 || {}),
          },
          storyNote3: {
            ...DEFAULT_HOMEPAGE_CONTENT.about.storyNote3,
            ...(parsed.about?.storyNote3 || {}),
          },
          workItems: Array.isArray(parsed.about?.workItems) && parsed.about.workItems.length > 0
            ? parsed.about.workItems
            : DEFAULT_HOMEPAGE_CONTENT.about.workItems,
          leftPolaroid: {
            ...DEFAULT_HOMEPAGE_CONTENT.about.leftPolaroid,
            ...(parsed.about?.leftPolaroid || {}),
          },
          rightPolaroid: {
            ...DEFAULT_HOMEPAGE_CONTENT.about.rightPolaroid,
            ...(parsed.about?.rightPolaroid || {}),
          },
          ticketBadges: Array.isArray(parsed.about?.ticketBadges)
            ? parsed.about.ticketBadges
            : DEFAULT_HOMEPAGE_CONTENT.about.ticketBadges,
        },
        pathways: {
          ...DEFAULT_HOMEPAGE_CONTENT.pathways,
          ...(parsed.pathways || {}),
        },
        letsTalk: {
          ...DEFAULT_HOMEPAGE_CONTENT.letsTalk,
          ...(parsed.letsTalk || {}),
          stickyNote: {
            ...DEFAULT_HOMEPAGE_CONTENT.letsTalk.stickyNote,
            ...(parsed.letsTalk?.stickyNote || {}),
          },
        },
        artStyles:
          Array.isArray(parsed.artStyles) && parsed.artStyles.length > 0
            ? parsed.artStyles
            : DEFAULT_HOMEPAGE_CONTENT.artStyles,
      };
    }
  } catch (err) {
    console.error('Failed to read site_content:', err);
  }

  // Dynamically resolve artist profile photos & links from published profiles in the database
  try {
    const artists = db.prepare("SELECT id, slug, name, avatar, cover_image FROM artist_profiles WHERE status = 'published'").all() as any[];
    const artistMap = new Map();
    for (const a of artists) {
      if (a.slug) artistMap.set(a.slug, a);
      if (a.id) artistMap.set(a.id, a);
    }

    // Resolve Hero Left Artist:
    const leftSlug = content.hero?.leftArtist?.artistSlug;
    const leftMatch = leftSlug ? artistMap.get(leftSlug) : null;
    const resolvedLeftImage =
      content.hero?.leftArtist?.customImageUrl?.trim() ||
      leftMatch?.avatar ||
      leftMatch?.cover_image ||
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80";
    const resolvedLeftName = content.hero?.leftArtist?.customName?.trim() || leftMatch?.name || "Ananya S.";
    const resolvedLeftUrl = leftMatch ? `/artists/${leftMatch.slug}` : "/commissions/portrait-artists";

    // Resolve Hero Right Artist:
    const rightSlug = content.hero?.rightArtist?.artistSlug;
    const rightMatch = rightSlug ? artistMap.get(rightSlug) : null;
    const resolvedRightImage =
      content.hero?.rightArtist?.customImageUrl?.trim() ||
      rightMatch?.avatar ||
      rightMatch?.cover_image ||
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80";
    const resolvedRightName = content.hero?.rightArtist?.customName?.trim() || rightMatch?.name || "Rohan M.";
    const resolvedRightUrl = rightMatch ? `/artists/${rightMatch.slug}` : "/commissions/portrait-artists";

    // Resolve About Left Polaroid:
    const polaroidSlug = content.about?.leftPolaroid?.artistSlug;
    const polaroidMatch = polaroidSlug ? artistMap.get(polaroidSlug) : null;
    const resolvedPolaroidImage =
      content.about?.leftPolaroid?.customImageUrl?.trim() ||
      polaroidMatch?.avatar ||
      polaroidMatch?.cover_image ||
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80";
    const resolvedPolaroidName = polaroidMatch?.name || "Ananya Sharma";
    const resolvedPolaroidUrl = polaroidMatch ? `/artists/${polaroidMatch.slug}` : "/commissions/portrait-artists";

    // Resolve Dynamic Floating Avatars:
    const resolvedFloatingAvatars = (content.hero?.floatingAvatars || []).map((av: any) => {
      const match = av.artistSlug ? artistMap.get(av.artistSlug) : null;
      return {
        ...av,
        effectiveImage:
          av.customImageUrl?.trim() ||
          match?.avatar ||
          match?.cover_image ||
          "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80",
        effectiveName: av.customName?.trim() || match?.name || "Featured Artist",
        profileUrl: match ? `/artists/${match.slug}` : "/commissions/portrait-artists",
      };
    });

    return {
      ...content,
      resolved: {
        hero: {
          leftImage: resolvedLeftImage,
          leftName: resolvedLeftName,
          leftUrl: resolvedLeftUrl,
          rightImage: resolvedRightImage,
          rightName: resolvedRightName,
          rightUrl: resolvedRightUrl,
          floatingAvatars: resolvedFloatingAvatars,
        },
        about: {
          leftPolaroidImage: resolvedPolaroidImage,
          leftPolaroidName: resolvedPolaroidName,
          leftPolaroidUrl: resolvedPolaroidUrl,
        },
      },
    };
  } catch (resolveErr) {
    console.error('Failed to resolve artist avatars for homepage content:', resolveErr);
    return content;
  }
}

export function updateHomepageContent(data: any): any {
  const db = getDb();
  const now = new Date().toISOString();

  let merged: any;
  if (!data || Object.keys(data).length === 0 || data.resetToDefault) {
    merged = DEFAULT_HOMEPAGE_CONTENT;
  } else {
    const current = getHomepageContent();
    merged = {
      hero: {
        ...current.hero,
        ...(data.hero || {}),
        stickers: { ...current.hero.stickers, ...(data.hero?.stickers || {}) },
        leftArtist: { ...current.hero.leftArtist, ...(data.hero?.leftArtist || {}) },
        rightArtist: { ...current.hero.rightArtist, ...(data.hero?.rightArtist || {}) },
        floatingAvatars: Array.isArray(data.hero?.floatingAvatars)
          ? data.hero.floatingAvatars
          : (current.hero.floatingAvatars || DEFAULT_HOMEPAGE_CONTENT.hero.floatingAvatars),
        heroCards: Array.isArray(data.hero?.heroCards)
          ? data.hero.heroCards
          : (current.hero.heroCards || DEFAULT_HOMEPAGE_CONTENT.hero.heroCards),
        heroCard: {
          ...(current.hero?.heroCard || DEFAULT_HOMEPAGE_CONTENT.hero.heroCard),
          ...(data.hero?.heroCard || {}),
          companion1: {
            ...((current.hero?.heroCard || DEFAULT_HOMEPAGE_CONTENT.hero.heroCard)?.companion1 || {}),
            ...(data.hero?.heroCard?.companion1 || {}),
          },
          companion2: {
            ...((current.hero?.heroCard || DEFAULT_HOMEPAGE_CONTENT.hero.heroCard)?.companion2 || {}),
            ...(data.hero?.heroCard?.companion2 || {}),
          },
        },
      },
      about: {
        ...current.about,
        ...(data.about || {}),
        leftPolaroid: { ...current.about.leftPolaroid, ...(data.about?.leftPolaroid || {}) },
        rightPolaroid: { ...current.about.rightPolaroid, ...(data.about?.rightPolaroid || {}) },
        ticketBadges: Array.isArray(data.about?.ticketBadges) ? data.about.ticketBadges : current.about.ticketBadges,
      },
      pathways: {
        ...current.pathways,
        ...(data.pathways || {}),
      },
      letsTalk: {
        ...current.letsTalk,
        ...(data.letsTalk || {}),
        stickyNote: {
          ...(current.letsTalk?.stickyNote || {}),
          ...(data.letsTalk?.stickyNote || {}),
        },
      },
      artStyles: Array.isArray(data.artStyles)
        ? data.artStyles
            .filter((s: any) => s && typeof s === 'object' && String(s.name || '').trim())
            .map((s: any, i: number) => {
              const name = String(s.name).trim();
              const slugBase = String(s.id || name)
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-+|-+$/g, '') || `style-${i + 1}`;
              const keywords = Array.isArray(s.keywords)
                ? s.keywords.map((k: any) => String(k).trim().toLowerCase()).filter(Boolean)
                : String(s.keywords || name)
                    .split(',')
                    .map((k: string) => k.trim().toLowerCase())
                    .filter(Boolean);
              const rawImg = String(s.image || '').trim();
              const safeImg = /^(\/|https?:\/\/)/i.test(rawImg) ? rawImg : '';
              return {
                id: slugBase,
                name,
                tagline: String(s.tagline || '').trim(),
                image: safeImg,
                keywords: keywords.length > 0 ? keywords : [name.toLowerCase()],
              };
            })
        : (current.artStyles || DEFAULT_HOMEPAGE_CONTENT.artStyles),
    };
  }

  db.prepare(`
    INSERT INTO site_content (id, content, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET content = excluded.content, updated_at = excluded.updated_at
  `).run('homepage', JSON.stringify(merged), now);

  return getHomepageContent();
}


