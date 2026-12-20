import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { getDb } from './db.ts';

const MAX_BACKUPS_TO_KEEP = 14;

export function getBackupDirectory(): string {
  const isServerless = Boolean(
    process.env.VERCEL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.LAMBDA_TASK_ROOT ||
      process.env.NOW_REGION
  );

  const dir = isServerless
    ? path.join(os.tmpdir(), 'artisteviva-data', 'backups')
    : path.join(process.cwd(), 'data', 'backups');

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export interface BackupEntry {
  filename: string;
  sizeBytes: number;
  createdAt: string;
}

export function listDatabaseBackups(): BackupEntry[] {
  const dir = getBackupDirectory();
  const files = fs
    .readdirSync(dir)
    .filter((name) => name.startsWith('artisteviva-') && name.endsWith('.db'));

  return files
    .map((filename) => {
      const stats = fs.statSync(path.join(dir, filename));
      return {
        filename,
        sizeBytes: stats.size,
        createdAt: stats.mtime.toISOString(),
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createDatabaseBackup(): BackupEntry {
  const db = getDb();
  const dir = getBackupDirectory();
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `artisteviva-${stamp}.db`;
  const targetPath = path.join(dir, filename);

  // Flush WAL and write a consistent atomic SQLite snapshot via VACUUM INTO
  try {
    db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
  } catch {}

  const escapedPath = targetPath.replace(/'/g, "''");
  db.exec(`VACUUM INTO '${escapedPath}';`);

  // Prune older snapshots beyond MAX_BACKUPS_TO_KEEP
  const backups = listDatabaseBackups();
  for (const old of backups.slice(MAX_BACKUPS_TO_KEEP)) {
    try {
      fs.unlinkSync(path.join(dir, old.filename));
    } catch {}
  }

  const stats = fs.statSync(targetPath);
  return {
    filename,
    sizeBytes: stats.size,
    createdAt: stats.mtime.toISOString(),
  };
}
