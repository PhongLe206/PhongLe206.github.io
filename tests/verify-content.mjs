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
  // 1. Validate .pages.yml schema and referenced paths
  const pagesRaw = await fs.readFile(path.join(ROOT, '.pages.yml'), 'utf8');
  const pagesCfg = yaml.load(pagesRaw);
  assert.ok(pagesCfg && typeof pagesCfg === 'object', '.pages.yml must parse to an object');
  assert.ok(pagesCfg.media?.input, '.pages.yml must define media.input');
  assert.equal(await exists(pagesCfg.media.input), true, `Missing media.input directory: ${pagesCfg.media.input}`);
  assert.ok(Array.isArray(pagesCfg.content) && pagesCfg.content.length >= 8, '.pages.yml must configure content collections/files');

  for (const item of pagesCfg.content) {
    assert.ok(item.path, `.pages.yml item ${item.name} missing path`);
    assert.equal(await exists(item.path), true, `.pages.yml path missing on disk: ${item.path}`);
  }

  // 2. Verify required migrated content & new hub files
  const requiredContent = [
    'content/posts/2026-12-10-dua-website-len-github-pages.md',
    'content/posts/2026-12-10-ple-dowload-in-tai-lieu-studocu-scribd.md',
    'content/posts/2026-12-11-chan-quang-cao-mien-phi-ublock-origin-lite.md',
    'content/projects/ple-dowload.md',
    'content/projects/website-ca-nhan.md',
    'content/apps/ple-dowload.md',
    'content/lab/sha256-verifier.md',
    'content/about/_index.md',
    'content/knowledge/lap-trinh/_index.md',
    'content/knowledge/cong-nghe/_index.md',
    'content/knowledge/dien-tu/_index.md',
    'content/knowledge/ky-thuat-may-tinh/_index.md',
    'content/knowledge/mang-may-tinh/_index.md',
    'content/knowledge/tri-tue-nhan-tao/_index.md',
    'content/knowledge/he-thong-nhung/_index.md',
    'content/knowledge/khoa-hoc/_index.md',
    'content/knowledge/tai-lieu-hoc-tap/_index.md',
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
    if (/\.(png|jpg|jpeg|webp|woff2|ico|zip)$/i.test(file)) continue;
    const text = await fs.readFile(file, 'utf8');
    for (const pat of secretPatterns) {
      assert.equal(pat.test(text), false, `Potential secret matched ${pat} in ${file}`);
    }
  }

  // 5. Validate GitHub snapshot.json
  const snapRaw = await fs.readFile(path.join(ROOT, 'data', 'github', 'snapshot.json'), 'utf8');
  const snap = JSON.parse(snapRaw);
  assert.ok(snap.repositories && typeof snap.repositories === 'object', 'snapshot.json missing repositories');
  for (const [repoName, repoData] of Object.entries(snap.repositories)) {
    assert.equal(repoData.private, false, `Private repository leaked into snapshot.json: ${repoName}`);
  }

  console.log('[verify-content] All content, CMS schema, secret scan, and GitHub snapshot checks passed.');
}

main().catch((err) => {
  console.error('[verify-content] FAILED:', err);
  process.exit(1);
});
