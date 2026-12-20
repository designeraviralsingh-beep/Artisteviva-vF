import { createDatabaseBackup, listDatabaseBackups } from '../src/lib/backup.ts';

const backup = createDatabaseBackup();
const all = listDatabaseBackups();

console.log(`Created SQLite backup: ${backup.filename} (${backup.sizeBytes} bytes)`);
console.log(`Total retained backups: ${all.length}`);
