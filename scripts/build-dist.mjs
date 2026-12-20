import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

const rootDir = process.cwd();
const standaloneBaseDir = path.join(rootDir, '.next', 'standalone');
const staticDir = path.join(rootDir, '.next', 'static');
const publicDir = path.join(rootDir, 'public');
const dataDbPath = path.join(rootDir, 'data', 'artisteviva.db');
const envExamplePath = path.join(rootDir, '.env.example');
const distDir = path.join(rootDir, 'dist');
const zipPath = path.join(rootDir, 'artisteviva-dist.zip');

const packageOnly = process.argv.includes('--package-only');

function resolveStandaloneAppDir() {
  if (fs.existsSync(path.join(standaloneBaseDir, 'server.js'))) {
    return standaloneBaseDir;
  }
  const nested = path.join(standaloneBaseDir, path.basename(rootDir));
  if (fs.existsSync(path.join(nested, 'server.js'))) {
    return nested;
  }
  return standaloneBaseDir;
}

if (!packageOnly || !fs.existsSync(path.join(resolveStandaloneAppDir(), 'server.js'))) {
  fs.rmSync(standaloneBaseDir, { recursive: true, force: true });
  console.log('Running Next.js standalone production build...');
  execSync('npx next build', {
    cwd: rootDir,
    stdio: 'inherit',
    env: { ...process.env, BUILD_STANDALONE: '1' },
  });
}

const standaloneDir = resolveStandaloneAppDir();
if (!fs.existsSync(path.join(standaloneDir, 'server.js'))) {
  throw new Error(`Expected standalone server at ${path.join(standaloneDir, 'server.js')}`);
}

// Ensure SQLite WAL changes are flushed into artisteviva.db before copying
if (fs.existsSync(dataDbPath)) {
  try {
    const db = new DatabaseSync(dataDbPath);
    db.exec('PRAGMA wal_checkpoint(PASSIVE);');
    db.close();
  } catch (err) {
    console.warn('WAL checkpoint warning:', err?.message || err);
  }
}

console.log('Assembling clean dist folder...');
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

// Copy core Next.js standalone runtime files (excluding dev/scratch root files)
fs.copyFileSync(path.join(standaloneDir, 'server.js'), path.join(distDir, 'server.js'));

const pkg = JSON.parse(fs.readFileSync(path.join(standaloneDir, 'package.json'), 'utf8'));
fs.writeFileSync(
  path.join(distDir, 'package.json'),
  JSON.stringify(
    {
      name: pkg.name || 'artisteviva-app',
      private: true,
      version: pkg.version || '1.0.0',
      type: pkg.type || 'module',
      scripts: {
        start: 'node server.js',
      },
      engines: {
        node: '>=22.0.0',
      },
    },
    null,
    2
  )
);

fs.cpSync(path.join(standaloneDir, '.next'), path.join(distDir, '.next'), { recursive: true });
if (fs.existsSync(staticDir)) {
  fs.cpSync(staticDir, path.join(distDir, '.next', 'static'), { recursive: true });
}
const standaloneNodeModules = fs.existsSync(path.join(standaloneDir, 'node_modules'))
  ? path.join(standaloneDir, 'node_modules')
  : path.join(standaloneBaseDir, 'node_modules');
fs.cpSync(standaloneNodeModules, path.join(distDir, 'node_modules'), { recursive: true });

if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, path.join(distDir, 'public'), { recursive: true });
}

// Copy persistent SQLite DB (clean single file without WAL/SHM locks or backups)
const distDataDir = path.join(distDir, 'data');
fs.mkdirSync(distDataDir, { recursive: true });
if (fs.existsSync(dataDbPath)) {
  fs.copyFileSync(dataDbPath, path.join(distDataDir, 'artisteviva.db'));
}

// Include safe .env.example template (NEVER bundle .env.local secrets)
if (fs.existsSync(envExamplePath)) {
  fs.copyFileSync(envExamplePath, path.join(distDir, '.env.example'));
}

fs.writeFileSync(
  path.join(distDir, 'HOSTING-GUIDE.txt'),
  [
    'Artiste Viva — Production Distribution Bundle',
    '===========================================',
    '',
    'Requirements:',
    '- Node.js 22+ (required for built-in node:sqlite)',
    '',
    'How to Host:',
    '1. Upload the contents of this dist folder (or unzip artisteviva-dist.zip) to your server.',
    '2. Configure environment variables (or copy .env.example to .env.local and fill in your values):',
    '   - ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_SESSION_SECRET',
    '   - NEXT_PUBLIC_SITE_URL (e.g. https://artisteviva.com)',
    '   - NEXT_PUBLIC_RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET',
    '   - SMTP_* or RESEND_API_KEY (optional — can also be configured in Owner Portal -> Settings)',
    '3. Start the server:',
    '   PORT=3000 HOSTNAME=0.0.0.0 node server.js',
    '',
    '4. Point your reverse proxy (Nginx / Caddy / Hostinger / cPanel Node app) to localhost:3000 with HTTPS.',
    '',
    'Note: Do NOT deploy as static HTML only — API routes, Razorpay checkout, Owner Portal auth, and SQLite require Node.js.',
  ].join('\n')
);

// Create zip archive for easy hosting upload
if (fs.existsSync(zipPath)) {
  fs.rmSync(zipPath, { force: true });
}

console.log('Compressing dist into artisteviva-dist.zip...');
if (process.platform === 'win32') {
  execSync(`tar -a -cf "${zipPath}" -C "${distDir}" .`, { stdio: 'inherit' });
} else {
  execSync(`cd "${distDir}" && zip -rq "${zipPath}" .`, { stdio: 'inherit' });
}

const zipStats = fs.statSync(zipPath);
console.log(`\nDONE! Created:\n- Folder: ${distDir}\n- Archive: ${zipPath} (${(zipStats.size / (1024 * 1024)).toFixed(2)} MB)`);
