import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, 'public');

async function exists(relPath) {
  try {
    await fs.access(path.join(PUBLIC, relPath));
    return true;
  } catch {
    return false;
  }
}

async function walkHtml(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === 'pagefind') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkHtml(full)));
    } else if (entry.name.endsWith('.html')) {
      files.push(full);
    }
  }
  return files;
}

function resolvePublicTarget(currentHtmlFile, rawUrl) {
  let cleaned = rawUrl.split('#')[0].split('?')[0].trim();
  if (!cleaned) return true;
  try {
    cleaned = decodeURIComponent(cleaned);
  } catch {
    // keep raw if malformed percent encoding
  }

  let targetFsPath;
  if (cleaned.startsWith('https://phongle206.github.io/')) {
    const rel = cleaned.slice('https://phongle206.github.io/'.length);
    targetFsPath = path.join(PUBLIC, rel);
  } else if (cleaned.startsWith('/')) {
    targetFsPath = path.join(PUBLIC, cleaned.slice(1));
  } else {
    targetFsPath = path.resolve(path.dirname(currentHtmlFile), cleaned);
  }

  if (fsSync.existsSync(targetFsPath) && fsSync.statSync(targetFsPath).isFile()) {
    return true;
  }
  if (fsSync.existsSync(path.join(targetFsPath, 'index.html'))) {
    return true;
  }
  return false;
}

async function main() {
  // 1. Verify legacy Jekyll URLs & assets are preserved
  const requiredFiles = [
    'index.html',
    '404.html',
    'sitemap.xml',
    'robots.txt',
    'index.xml',
    'feed.xml',
    'pagefind/pagefind.js',
    'bai-viet/index.html',
    'bai-viet/dua-website-len-github-pages/index.html',
    'bai-viet/ple-dowload-in-tai-lieu-studocu-scribd/index.html',
    'bai-viet/chan-quang-cao-mien-phi-ublock-origin-lite/index.html',
    'bai-viet/tu-dong-edit-video-openchatcut-ket-hop-gemini/index.html',
    'bai-viet/auto-accept-hoan-toan-tren-antigravity/index.html',
    'du-an/index.html',
    'du-an/ple-dowload/index.html',
    'du-an/website-ca-nhan/index.html',
    'the/index.html',
    'posts/index.html',
    'posts/dua-website-len-github-pages/index.html',
    'posts/ple-dowload-in-tai-lieu-studocu-scribd/index.html',
    'posts/chan-quang-cao-mien-phi-ublock-origin-lite/index.html',
    'posts/tu-dong-edit-video-openchatcut-ket-hop-gemini/index.html',
    'posts/auto-accept-hoan-toan-tren-antigravity/index.html',
    'products/index.html',
    'products/ple-dowload/index.html',
    'products/website-ca-nhan/index.html',
    'products/sha256-verifier/index.html',
    'apps/index.html',
    'apps/ple-dowload/index.html',
    'projects/index.html',
    'projects/ple-dowload/index.html',
    'projects/website-ca-nhan/index.html',
    'knowledge/index.html',
    'knowledge/dien-tu/index.html',
    'lab/index.html',
    'lab/sha256-verifier/index.html',
    'about/index.html',
    'tags/index.html',
    'categories/index.html',
  ];

  for (const rel of requiredFiles) {
    assert.equal(await exists(rel), true, `Missing required built file: public/${rel}`);
  }

  const legacyAssets = [
    ['assets/favicon.svg', 'favicon.svg'],
    ['assets/og-default.png', 'images/og-default.png'],
    ...[
      'inter-italic-latin.woff2',
      'inter-italic-vietnamese.woff2',
      'inter-normal-latin.woff2',
      'inter-normal-vietnamese.woff2',
      'jetbrains-mono-normal-latin.woff2',
      'jetbrains-mono-normal-vietnamese.woff2',
    ].map((font) => [`assets/fonts/${font}`, `fonts/${font}`]),
  ];
  for (const [legacyPath, currentPath] of legacyAssets) {
    const legacy = await fs.readFile(path.join(PUBLIC, legacyPath));
    const current = await fs.readFile(path.join(PUBLIC, currentPath));
    assert.ok(legacy.equals(current), `Legacy asset differs from ${currentPath}: ${legacyPath}`);
  }

  // 2. Verify RSS feeds & sitemap XML are valid
  const rssContent = await fs.readFile(path.join(PUBLIC, 'index.xml'), 'utf8');
  assert.ok(rssContent.includes('<rss') && rssContent.includes('<item>'), 'index.xml missing RSS items');
  const sitemapContent = await fs.readFile(path.join(PUBLIC, 'sitemap.xml'), 'utf8');
  assert.ok(sitemapContent.includes('<urlset') && sitemapContent.includes('/posts/'), 'sitemap.xml missing URLs');
  const robotsContent = await fs.readFile(path.join(PUBLIC, 'robots.txt'), 'utf8');
  assert.ok(robotsContent.includes('Sitemap: https://phongle206.github.io/sitemap.xml'), 'robots.txt missing sitemap URL');

  // 3. Verify all built HTML files for broken internal links, SEO tags, and alt attributes
  const htmlFiles = await walkHtml(PUBLIC);
  let checkedPages = 0;
  let checkedLinks = 0;

  for (const file of htmlFiles) {
    const html = await fs.readFile(file, 'utf8');
    const relName = path.relative(PUBLIC, file);

    // Skip Hugo alias meta-refresh redirect files
    if (html.includes('http-equiv=refresh') || html.includes('http-equiv="refresh"')) {
      continue;
    }
    checkedPages += 1;

    assert.ok(/<title>[^<]+<\/title>/i.test(html), `Missing <title> in ${relName}`);
    assert.ok(/rel=["']?canonical["']?/i.test(html), `Missing canonical link in ${relName}`);
    assert.ok(/<main\b/i.test(html), `Missing <main> landmark in ${relName}`);
    assert.equal(html.includes('&lt;nil&gt;') || html.includes('<nil>'), false, `Found <nil> in ${relName}`);

    if (!relName.endsWith('404.html')) {
      assert.ok(/name=["']?description["']?/i.test(html), `Missing meta description in ${relName}`);
      assert.ok(/property=["']?og:title["']?/i.test(html), `Missing og:title in ${relName}`);
    }

    // Verify all <img> have alt attribute
    const imgTags = html.match(/<img\b[^>]*>/gi) || [];
    for (const img of imgTags) {
      assert.ok(/\balt=/i.test(img), `Image missing alt attribute in ${relName}: ${img}`);
    }

    // Verify internal href & src links resolve inside public/
    const attrRegex = /\b(?:href|src)=["']?([^"'\s>]+)/gi;
    let match;
    while ((match = attrRegex.exec(html)) !== null) {
      const target = match[1];
      if (
        target.startsWith('#') ||
        target.startsWith('mailto:') ||
        target.startsWith('tel:') ||
        target.startsWith('javascript:') ||
        target.startsWith('data:')
      ) {
        continue;
      }
      if (
        (target.startsWith('http://') || target.startsWith('https://')) &&
        !target.startsWith('https://phongle206.github.io/')
      ) {
        continue;
      }
      checkedLinks += 1;
      assert.equal(
        resolvePublicTarget(file, target),
        true,
        `Broken internal reference "${target}" found in ${relName}`
      );
    }
  }

  console.log(
    `[verify-build] Checked ${checkedPages} built pages, ${checkedLinks} internal links, all legacy aliases, RSS, sitemap, and SEO tags passed.`
  );
}

main().catch((err) => {
  console.error('[verify-build] FAILED:', err);
  process.exit(1);
});
