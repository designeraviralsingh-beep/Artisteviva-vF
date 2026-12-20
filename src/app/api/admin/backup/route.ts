import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { getOwnerSession } from '@/lib/auth';
import {
  createDatabaseBackup,
  getBackupDirectory,
  listDatabaseBackups,
} from '@/lib/backup';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const downloadName = searchParams.get('download');

  if (downloadName) {
    const safeName = path.basename(downloadName);
    if (!safeName.startsWith('artisteviva-') || !safeName.endsWith('.db')) {
      return NextResponse.json({ error: 'Invalid backup filename' }, { status: 400 });
    }
    const filePath = path.join(getBackupDirectory(), safeName);
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Backup not found' }, { status: 404 });
    }
    const buf = fs.readFileSync(filePath);
    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': 'application/x-sqlite3',
        'Content-Disposition': `attachment; filename="${safeName}"`,
        'Cache-Control': 'no-store',
      },
    });
  }

  const backups = listDatabaseBackups();
  return NextResponse.json({ success: true, backups });
}

export async function POST() {
  const session = await getOwnerSession();
  if (!session.isAuthenticated) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const backup = createDatabaseBackup();
    const backups = listDatabaseBackups();
    return NextResponse.json({
      success: true,
      message: 'Database backup created successfully.',
      backup,
      backups,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to create database backup' },
      { status: 500 }
    );
  }
}
