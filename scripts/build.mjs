import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');

function resolveHugoBinary() {
  try {
    execFileSync('hugo', ['version'], { stdio: 'ignore' });
    return 'hugo';
  } catch {
    if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
      const candidate = path.join(process.env.LOCALAPPDATA, 'Programs', 'hugo', 'hugo.exe');
      if (fsSync.existsSync(candidate)) {
        return candidate;
      }
    }
    throw new Error('Hugo binary not found in PATH or %LOCALAPPDATA%\\Programs\\hugo\\hugo.exe');
  }
}

async function ensureLegacyFeedCopy() {
  const indexXml = path.join(PUBLIC_DIR, 'index.xml');
  const feedXml = path.join(PUBLIC_DIR, 'feed.xml');
  try {
    await fs.access(feedXml);
  } catch {
    try {
      await fs.copyFile(indexXml, feedXml);
      console.log('[build] Copied index.xml -> feed.xml for legacy RSS compatibility');
    } catch {
      // ignore if index.xml missing
    }
  }
}

async function main() {
  const hugoBin = resolveHugoBinary();
  await fs.rm(PUBLIC_DIR, { recursive: true, force: true });
  console.log(`[build] > ${hugoBin} --gc --minify`);
  execFileSync(hugoBin, ['--gc', '--minify'], { stdio: 'inherit', cwd: ROOT });
  await ensureLegacyFeedCopy();
  console.log('[build] > npx pagefind --site public --force-language vi');
  execSync('npx pagefind --site public --force-language vi', { stdio: 'inherit', cwd: ROOT });
  console.log('[build] Production build + Pagefind indexing completed.');
}

main().catch((err) => {
  console.error('[build] Failed:', err.message || err);
  process.exit(1);
});
