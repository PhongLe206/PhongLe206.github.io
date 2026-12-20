import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import yaml from 'js-yaml';

const ROOT = process.cwd();

async function exists(relPath) {
  try {
    await fs.access(path.join(ROOT, relPath));
    return true;
  } catch {
    return false;
  }
}

async function walkFiles(dir, ignoreDirs = new Set()) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (ignoreDirs.has(entry.name)) continue;
    if (path.basename(dir) === '.agk' && ['state', 'config.local.json'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(full, ignoreDirs)));
    } else {
      files.push(full);
    }
  }
  return files;
}

async function main() {
  // 1. Validate the YAML data and content directories consumed by Hugo.
  const profile = yaml.load(await fs.readFile(path.join(ROOT, 'data/site/profile.yaml'), 'utf8'));
  assert.ok(profile && typeof profile === 'object' && !Array.isArray(profile), 'Invalid YAML data: data/site/profile.yaml');
  for (const rel of ['content/posts', 'content/products', 'content/about', 'static/images']) {
    assert.ok((await fs.stat(path.join(ROOT, rel))).isDirectory(), `Missing content directory: ${rel}`);
  }

  // 2. Verify required real content files
  const requiredContent = [
    'content/posts/2026-12-10-dua-website-len-github-pages.md',
    'content/posts/2026-12-10-ple-dowload-in-tai-lieu-studocu-scribd.md',
    'content/posts/2026-12-11-chan-quang-cao-mien-phi-ublock-origin-lite.md',
    'content/posts/2026-12-13-tu-dong-edit-video-openchatcut-ket-hop-gemini.md',
    'content/posts/2026-12-14-auto-accept-hoan-toan-tren-antigravity.md',
    'content/products/ple-dowload.md',
    'content/products/website-ca-nhan.md',
    'content/products/sha256-verifier.md',
    'content/about/_index.md',
  ];
  for (const rel of requiredContent) {
    assert.equal(await exists(rel), true, `Missing required content file: ${rel}`);
  }

  // 3. Assert zero leftover Liquid syntax in content/
  const contentFiles = await walkFiles(path.join(ROOT, 'content'));
  for (const file of contentFiles) {
    const text = await fs.readFile(file, 'utf8');
    assert.equal(/\{\{|\{%/.test(text), false, `Leftover Liquid tag found in ${file}`);
  }

  // 4. Scan repo source files for accidental secrets
  const ignoreDirs = new Set(['.git', 'node_modules', 'themes', 'public', 'resources', 'tests']);
  const sourceFiles = await walkFiles(ROOT, ignoreDirs);
  const secretPatterns = [
    /ghp_[A-Za-z0-9]{20,}/,
    /github_pat_[A-Za-z0-9_]{20,}/,
    /AKIA[0-9A-Z]{16}/,
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  ];
  for (const file of sourceFiles) {
    if (/\.(png|jpg|jpeg|webp|avif|gif|woff2|ico|zip)$/i.test(file)) continue;
    const text = await fs.readFile(file, 'utf8');
    for (const pat of secretPatterns) {
      assert.equal(pat.test(text), false, `Potential secret matched ${pat} in ${file}`);
    }
  }

  console.log('[verify-content] All content, YAML data, and secret scan checks passed.');
}

main().catch((err) => {
  console.error('[verify-content] FAILED:', err);
  process.exit(1);
});
