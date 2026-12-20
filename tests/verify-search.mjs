import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import fsSync from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.pf_meta': 'application/octet-stream',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
  '.wasm': 'application/wasm',
};

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/opt/google/chrome/chrome',
    '/usr/bin/microsoft-edge',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fsSync.existsSync(c)) return c;
  }
  return null;
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(PUBLIC, urlPath.replace(/^\/+/, ''));
      try {
        const stat = await fs.stat(filePath);
        if (stat.isDirectory()) {
          filePath = path.join(filePath, 'index.html');
        }
      } catch {
        // fallback 404
      }
      try {
        const data = await fs.readFile(filePath);
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(data);
      } catch {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function waitForCdpUrl(port, proc, getStderr) {
  for (let i = 0; i < 120; i++) {
    if (proc.exitCode !== null) {
      throw new Error(`Browser exited early (${proc.exitCode}): ${getStderr()}`);
    }
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const targets = await res.json();
      const pageTarget = targets.find((t) => t.type === 'page');
      if (pageTarget?.webSocketDebuggerUrl) return pageTarget.webSocketDebuggerUrl;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for headless browser CDP. stderr=${getStderr()}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (msg) => {
      const data = JSON.parse(msg.data);
      if (data.id && this.pending.has(data.id)) {
        const { resolve, reject } = this.pending.get(data.id);
        this.pending.delete(data.id);
        if (data.error) reject(new Error(data.error.message));
        else resolve(data.result);
      } else if (data.method) {
        this.events.push(data);
      }
    });
  }

  async send(method, params = {}) {
    await this.ready;
    const id = this.nextId++;
    const payload = JSON.stringify({ id, method, params });
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(payload);
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Browser eval error: ${JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result?.value;
  }

  close() {
    this.ws.close();
  }
}

async function navigateAndWait(cdp, url) {
  await cdp.send('Page.navigate', { url });
  for (let i = 0; i < 40; i++) {
    const state = await cdp.eval('document.readyState');
    if (state === 'complete') {
      await new Promise((r) => setTimeout(r, 120));
      return;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`Navigation timed out for ${url}`);
}

async function main() {
  const browserPath = findBrowser();
  assert.ok(browserPath, 'No Chromium/Edge/Chrome browser found for real search and DOM tests');

  const { server, baseUrl } = await startStaticServer();
  const userDataDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ple-cdp-'));
  const cdpPort = 9229;

  let browserStderr = '';
  const proc = spawn(
    browserPath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--no-first-run',
      '--no-default-browser-check',
      '--remote-debugging-address=127.0.0.1',
      '--remote-allow-origins=*',
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );
  proc.stderr?.on('data', (chunk) => {
    browserStderr += chunk.toString();
  });

  let cdp;
  try {
    const wsUrl = await waitForCdpUrl(cdpPort, proc, () => browserStderr.slice(-1000));
    cdp = new CdpClient(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // 1. Test Pagefind search (accented + unaccented Vietnamese + app/project terms)
    await navigateAndWait(cdp, `${baseUrl}/`);
    const queries = [
      { q: 'chặn quảng cáo', expectedUrl: '/posts/chan-quang-cao-mien-phi-ublock-origin-lite/' },
      { q: 'chan quang cao', expectedUrl: '/posts/chan-quang-cao-mien-phi-ublock-origin-lite/' },
      { q: 'hướng dẫn', expectedUrl: '/posts/' },
      { q: 'huong dan', expectedUrl: '/posts/' },
      { q: 'dua website', expectedUrl: '/posts/dua-website-len-github-pages/' },
      { q: 'dien tu', expectedUrl: '/knowledge/dien-tu/' },
      { q: 'Ple Dowload', expectedUrl: '/apps/ple-dowload/' },
      { q: 'GitHub Pages', expectedUrl: '/posts/dua-website-len-github-pages/' },
    ];

    const searchReport = await cdp.eval(`(async () => {
      const pf = await import('/pagefind/pagefind.js');
      await pf.init();
      const queries = ${JSON.stringify(queries)};
      const out = [];
      for (const item of queries) {
        const res = await pf.search(item.q);
        const firstThree = await Promise.all(res.results.slice(0, 5).map(r => r.data()));
        out.push({
          q: item.q,
          count: res.results.length,
          urls: firstThree.map(d => d.url),
          excerpt: firstThree[0]?.excerpt || '',
        });
      }
      return out;
    })()`);

    for (let i = 0; i < queries.length; i++) {
      const expected = queries[i].expectedUrl;
      const actual = searchReport[i];
      assert.ok(actual.count > 0, `Search query "${actual.q}" returned 0 results`);
      assert.ok(
        actual.urls.some((u) => u.includes(expected)),
        `Search query "${actual.q}" did not include "${expected}" in top results: ${JSON.stringify(actual.urls)}`
      );
      assert.ok(actual.excerpt.length > 0, `Search query "${actual.q}" returned empty excerpt`);
    }

    // 2. Test Ctrl+K / button opens Pagefind modal in live UI
    const modalWorks = await cdp.eval(`(async () => {
      const trigger = document.querySelector('[data-open-search]');
      trigger.click();
      await new Promise(r => setTimeout(r, 250));
      const modal = document.getElementById('ple-search-modal');
      const input = document.getElementById('ple-search-input');
      input.value = 'chan quang cao';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 450));
      const count = document.querySelectorAll('#ple-search-results .ple-search-item').length;
      const opened = !modal.hidden;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      const escapeClosed = modal.hidden;
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
      return { opened, resultCount: count, escapeClosed, shortcutOpened: !modal.hidden };
    })()`);
    assert.equal(modalWorks.opened, true, 'Search modal did not open');
    assert.ok(modalWorks.resultCount > 0, 'Search modal UI did not render live results');
    assert.equal(modalWorks.escapeClosed, true, 'Esc did not close the search modal');
    assert.equal(modalWorks.shortcutOpened, true, 'Ctrl+K did not open the search modal');

    // 3. Test Dark / Light mode switcher
    const themeToggleOk = await cdp.eval(`(() => {
      const html = document.documentElement;
      const before = html.classList.contains('dark');
      document.getElementById('appearance-switcher').click();
      const after = html.classList.contains('dark');
      document.getElementById('appearance-switcher').click();
      return before !== after;
    })()`);
    assert.equal(themeToggleOk, true, 'Appearance switcher did not toggle dark/light class');

    // 4. Test Lab SHA-256 interactive Web Crypto tool
    await navigateAndWait(cdp, `${baseUrl}/lab/sha256-verifier/`);
    const expectedSha = crypto.createHash('sha256').update('Ple 2.0').digest('hex');
    const actualSha = await cdp.eval(`(async () => {
      const input = document.getElementById('sha-text-input');
      input.value = 'Ple 2.0';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise(r => setTimeout(r, 200));
      return document.getElementById('sha-output').textContent.trim();
    })()`);
    assert.equal(actualSha, expectedSha, 'Lab SHA-256 Web Crypto output mismatch');

    const droppedFileSha = await cdp.eval(`(async () => {
      const transfer = new DataTransfer();
      transfer.items.add(new File(['Ple 2.0'], 'checksum.txt'));
      document.getElementById('sha-dropzone').dispatchEvent(new DragEvent('drop', { dataTransfer: transfer }));
      await new Promise(r => setTimeout(r, 200));
      return {
        hash: document.getElementById('sha-output').textContent.trim(),
        label: document.getElementById('sha-meta').textContent,
      };
    })()`);
    assert.equal(droppedFileSha.hash, expectedSha, 'Dropped file SHA-256 output mismatch');
    assert.ok(droppedFileSha.label.includes('checksum.txt'), 'Lab did not process the dropped file');

    await navigateAndWait(cdp, `${baseUrl}/apps/`);
    const filters = await cdp.eval(`(() => {
      const card = document.querySelector('[data-app-card][data-title="Ple Dowload"]');
      const query = document.getElementById('apps-filter-query');
      const filter = (value) => {
        query.value = value;
        query.dispatchEvent(new Event('input', { bubbles: true }));
        return !card.hidden;
      };
      const accented = filter('plé dowload');
      const unmatched = filter('missing-app-xyz');
      const emptyMessageShown = !document.getElementById('apps-filter-empty').hidden;
      const reset = filter('');
      return { accented, unmatched, emptyMessageShown, reset };
    })()`);
    assert.deepEqual(filters, { accented: true, unmatched: false, emptyMessageShown: true, reset: true });

    // 5. Test responsive zero horizontal overflow across key routes & viewports
    const routes = [
      '/',
      '/posts/',
      '/posts/ple-dowload-in-tai-lieu-studocu-scribd/',
      '/apps/',
      '/apps/ple-dowload/',
      '/projects/',
      '/projects/ple-dowload/',
      '/knowledge/',
      '/lab/sha256-verifier/',
      '/about/',
    ];
    const viewports = [
      { width: 375, height: 812, mobile: true },
      { width: 768, height: 1024, mobile: true },
      { width: 1440, height: 900, mobile: false },
    ];
    for (const vp of viewports) {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: vp.width,
        height: vp.height,
        deviceScaleFactor: 1,
        mobile: vp.mobile,
      });
      for (const route of routes) {
        await navigateAndWait(cdp, `${baseUrl}${route}`);
        const metrics = await cdp.eval(
          '({ sw: document.documentElement.scrollWidth, iw: window.innerWidth })'
        );
        assert.ok(
          metrics.sw <= metrics.iw,
          `Horizontal overflow on ${route} at ${vp.width}px: scrollWidth=${metrics.sw} > innerWidth=${metrics.iw}`
        );
      }
    }

    const runtimeErrors = cdp.events.filter((e) => e.method === 'Runtime.exceptionThrown');
    assert.equal(runtimeErrors.length, 0, `Uncaught browser exceptions: ${JSON.stringify(runtimeErrors)}`);

    console.log(
      `[verify-search] Passed: ${queries.length} Pagefind queries (accented & unaccented), search modal and shortcuts, dark/light toggle, app filters, SHA-256 text and file, and ${routes.length * viewports.length} responsive viewport checks.`
    );
  } finally {
    if (cdp) cdp.close();
    proc.kill('SIGTERM');
    server.close();
    await fs.rm(userDataDir, { recursive: true, force: true }).catch(() => {});
  }
}

main().catch((err) => {
  console.error('[verify-search] FAILED:', err);
  process.exit(1);
});
