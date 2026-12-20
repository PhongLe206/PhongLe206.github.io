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
  const dataFiles = [
    'data/site/profile.yaml', 'data/site/home.yaml', 'data/site/categories.yaml',
    'data/site/knowledge_topics.yaml', 'data/site/giscus.yaml', 'data/github/config.yaml',
  ];
  for (const rel of dataFiles) {
    const value = yaml.load(await fs.readFile(path.join(ROOT, rel), 'utf8'));
    assert.ok(value && typeof value === 'object' && !Array.isArray(value), `Invalid YAML data: ${rel}`);
  }
  const { categories } = yaml.load(await fs.readFile(path.join(ROOT, 'data/site/categories.yaml'), 'utf8'));
  assert.ok(Array.isArray(categories) && categories.length > 0, 'Missing article categories');
  assert.ok(categories.every(c => typeof c.name === 'string' && c.name && typeof c.slug === 'string' && c.slug), 'Invalid category');
  assert.equal(new Set(categories.map(c => c.slug)).size, categories.length, 'Duplicate category slug');
  for (const rel of ['content/posts', 'content/apps', 'content/projects', 'content/knowledge', 'content/lab', 'static/images']) {
    assert.ok((await fs.stat(path.join(ROOT, rel))).isDirectory(), `Missing content directory: ${rel}`);
  }

  // 2. Verify required migrated content & new hub files
  const requiredContent = [
    'content/posts/2026-12-10-dua-website-len-github-pages.md',
    'content/posts/2026-12-10-ple-dowload-in-tai-lieu-studocu-scribd.md',
    'content/posts/2026-12-11-chan-quang-cao-mien-phi-ublock-origin-lite.md',
    'content/posts/2026-12-13-tu-dong-edit-video-openchatcut-ket-hop-gemini.md',
    'content/posts/2026-12-14-auto-accept-hoan-toan-tren-antigravity.md',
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
    if (/\.(png|jpg|jpeg|webp|avif|gif|woff2|ico|zip)$/i.test(file)) continue;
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

  console.log('[verify-content] All content, YAML data, secret scan, and GitHub snapshot checks passed.');
}

main().catch((err) => {
  console.error('[verify-content] FAILED:', err);
  process.exit(1);
});
