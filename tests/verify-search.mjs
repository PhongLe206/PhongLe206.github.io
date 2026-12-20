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
  const fragmentGate = {
    hold: false,
    held: [],
    onHold: null,
    releaseAll() {
      this.hold = false;
      const toRelease = this.held.splice(0, this.held.length);
      for (const entry of toRelease) {
        entry.release();
      }
    },
    async waitForAllReleased() {
      await Promise.all(this.held.map((e) => e.done));
    },
  };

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
        if (fragmentGate.hold && urlPath.endsWith('.pf_fragment')) {
          let release;
          let markDone;
          const gatePromise = new Promise((r) => {
            release = r;
          });
          const done = new Promise((r) => {
            markDone = r;
          });
          fragmentGate.held.push({ urlPath, release, done });
          if (typeof fragmentGate.onHold === 'function') {
            fragmentGate.onHold(urlPath);
          }
          await gatePromise;
          const ext = path.extname(filePath).toLowerCase();
          res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
          res.end(data, () => markDone());
          return;
        }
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
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}`, fragmentGate });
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

async function waitFor(cdp, expr, timeoutMs = 4000, label = 'condition') {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const ok = await cdp.eval(expr);
    if (ok) return ok;
    await new Promise((r) => setTimeout(r, 25));
  }
  throw new Error(`Timed out after ${timeoutMs}ms waiting for: ${label}`);
}

const KEY_SPECS = {
  Enter: { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' },
  Tab: { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 },
  ShiftTab: { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, modifiers: 8 },
  ArrowDown: { key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 },
  ArrowUp: { key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38 },
  Escape: { key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 },
  Slash: { key: '/', code: 'Slash', windowsVirtualKeyCode: 191, text: '/' },
  CtrlK: { key: 'k', code: 'KeyK', windowsVirtualKeyCode: 75, modifiers: 2 },
};

async function pressKey(cdp, spec) {
  const params = typeof spec === 'string' ? KEY_SPECS[spec] : spec;
  assert.ok(params, `Unknown key spec: ${String(spec)}`);
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    ...params,
  });
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key: params.key,
    code: params.code,
    windowsVirtualKeyCode: params.windowsVirtualKeyCode,
    modifiers: params.modifiers || 0,
  });
}

async function readSitemapRoutes() {
  const xml = await fs.readFile(path.join(PUBLIC, 'sitemap.xml'), 'utf8');
  const locs = [...xml.matchAll(/<loc>https:\/\/phongle206\.github\.io(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
  assert.ok(locs.length > 0, 'No URLs found in public/sitemap.xml');
  const unique = [...new Set([...locs, '/404.html', '/tags/'])];
  return unique;
}

async function main() {
  const browserPath = findBrowser();
  assert.ok(browserPath, 'No Chromium/Edge/Chrome browser found for real search and DOM tests');

  const { server, baseUrl, fragmentGate } = await startStaticServer();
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
    await cdp.send('Network.enable');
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
      { q: 'Ple Dowload', expectedUrl: '/products/ple-dowload/' },
      { q: 'SHA-256', expectedUrl: '/products/sha256-verifier/' },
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

    // 2. BUG-03 Regression: Search modal keyboard navigation, focus trap, IME, and race condition
    // 2a. Slash shortcut opens modal and focuses input; Escape closes modal
    await pressKey(cdp, 'Slash');
    await waitFor(cdp, `!document.getElementById('ple-search-modal').hidden`, 2000, 'modal opened via /');
    const slashFocusedId = await waitFor(
      cdp,
      `document.activeElement?.id === 'ple-search-input' ? document.activeElement.id : null`,
      2000,
      'search input focused via /'
    );
    assert.equal(slashFocusedId, 'ple-search-input', '/ did not focus search input');
    await pressKey(cdp, 'Escape');
    await waitFor(cdp, `document.getElementById('ple-search-modal').hidden`, 2000, 'modal closed via Escape');

    // 2b. Core BUG-03: Click trigger, search "github", Tab to close button, Enter closes modal without navigating
    await cdp.eval(`document.querySelector('[data-open-search]').click()`);
    await waitFor(cdp, `!document.getElementById('ple-search-modal').hidden`, 2000, 'modal opened via trigger');
    await cdp.eval(`(() => {
      const input = document.getElementById('ple-search-input');
      input.value = 'github';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await waitFor(
      cdp,
      `document.querySelectorAll('#ple-search-results .ple-search-item').length >= 2 && document.getElementById('ple-search-status').textContent.includes('Tìm thấy')`,
      4000,
      'github results rendered'
    );
    await waitFor(cdp, `document.activeElement?.id === 'ple-search-input'`, 2000, 'input focused before Tab');
    await pressKey(cdp, 'Tab');
    const afterTabId = await cdp.eval(`document.activeElement?.id`);
    assert.equal(afterTabId, 'ple-search-close', `Tab from search input should focus close button, got "${afterTabId}"`);
    await pressKey(cdp, 'Enter');
    await new Promise((r) => setTimeout(r, 150));
    const afterCloseEnter = await cdp.eval(`({
      pathname: location.pathname,
      hidden: document.getElementById('ple-search-modal').hidden,
      restoredFocus: Boolean(document.activeElement?.hasAttribute('data-open-search')),
    })`);
    assert.equal(afterCloseEnter.pathname, '/', `BUG-03: Enter on close button navigated to ${afterCloseEnter.pathname}`);
    assert.equal(afterCloseEnter.hidden, true, 'BUG-03: Enter on close button did not close search modal');
    assert.equal(afterCloseEnter.restoredFocus, true, 'Closing search modal did not restore focus to trigger');

    // 2c. Ctrl+K, Shift+Tab / Tab focus trap, and Enter on focused result opens THAT result
    await pressKey(cdp, 'CtrlK');
    await waitFor(cdp, `!document.getElementById('ple-search-modal').hidden`, 2000, 'modal opened via Ctrl+K');
    await waitFor(cdp, `document.activeElement?.id === 'ple-search-input'`, 2000, 'input focused via Ctrl+K');
    await cdp.eval(`(() => {
      const input = document.getElementById('ple-search-input');
      input.value = 'github';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await waitFor(
      cdp,
      `document.querySelectorAll('#ple-search-results .ple-search-item').length >= 2 && document.getElementById('ple-search-status').textContent.includes('Tìm thấy')`,
      4000,
      'github results rendered for Ctrl+K'
    );
    const resultHrefs = await cdp.eval(`Array.from(document.querySelectorAll('#ple-search-results .ple-search-item')).map(el => el.getAttribute('href'))`);
    assert.ok(resultHrefs.length >= 2, 'Expected at least 2 search results for "github"');
    assert.notEqual(resultHrefs[0], resultHrefs[1], 'Expected distinct URLs for first two search results');

    // Shift+Tab from input wraps to last result item
    await pressKey(cdp, 'ShiftTab');
    const wrappedToLast = await cdp.eval(`(() => {
      const items = document.querySelectorAll('#ple-search-results .ple-search-item');
      return document.activeElement === items[items.length - 1];
    })()`);
    assert.equal(wrappedToLast, true, 'Shift+Tab from search input did not wrap focus to last modal item');

    // Tab from last wraps back to search input
    await pressKey(cdp, 'Tab');
    assert.equal(await cdp.eval(`document.activeElement?.id`), 'ple-search-input', 'Tab from last item did not wrap to search input');

    // Tab -> close -> item[0] -> item[1] -> Shift+Tab -> item[0] -> Tab -> item[1]
    await pressKey(cdp, 'Tab');
    assert.equal(await cdp.eval(`document.activeElement?.id`), 'ple-search-close');
    await pressKey(cdp, 'Tab');
    assert.equal(await cdp.eval(`document.activeElement?.getAttribute('href')`), resultHrefs[0]);
    await pressKey(cdp, 'Tab');
    assert.equal(await cdp.eval(`document.activeElement?.getAttribute('href')`), resultHrefs[1]);
    await pressKey(cdp, 'ShiftTab');
    assert.equal(await cdp.eval(`document.activeElement?.getAttribute('href')`), resultHrefs[0]);
    await pressKey(cdp, 'Tab');
    assert.equal(await cdp.eval(`document.activeElement?.getAttribute('href')`), resultHrefs[1]);

    // Enter on focused item[1] opens resultHrefs[1], not resultHrefs[0]
    await pressKey(cdp, 'Enter');
    await waitFor(
      cdp,
      `location.pathname === ${JSON.stringify(resultHrefs[1])}`,
      4000,
      `Enter on focused result #2 navigating to ${resultHrefs[1]}`
    );

    // 2d. ArrowDown / ArrowUp + Enter on input navigates to selected result
    await navigateAndWait(cdp, `${baseUrl}/`);
    await pressKey(cdp, 'CtrlK');
    await waitFor(cdp, `!document.getElementById('ple-search-modal').hidden`, 2000, 'modal opened for arrow test');
    await waitFor(cdp, `document.activeElement?.id === 'ple-search-input'`, 2000, 'input focused for arrow test');
    await cdp.eval(`(() => {
      const input = document.getElementById('ple-search-input');
      input.value = 'github';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await waitFor(
      cdp,
      `document.querySelectorAll('#ple-search-results .ple-search-item').length >= 2 && document.getElementById('ple-search-status').textContent.includes('Tìm thấy')`,
      4000,
      'github results rendered for arrow test'
    );
    await pressKey(cdp, 'ArrowDown');
    assert.equal(
      await cdp.eval(`document.querySelectorAll('#ple-search-results .ple-search-item')[1]?.getAttribute('aria-selected')`),
      'true',
      'ArrowDown did not select second result'
    );
    await pressKey(cdp, 'ArrowUp');
    assert.equal(
      await cdp.eval(`document.querySelectorAll('#ple-search-results .ple-search-item')[0]?.getAttribute('aria-selected')`),
      'true',
      'ArrowUp did not select first result'
    );
    await pressKey(cdp, 'ArrowDown');
    await pressKey(cdp, 'Enter');
    await waitFor(
      cdp,
      `location.pathname === ${JSON.stringify(resultHrefs[1])}`,
      4000,
      `ArrowDown+Enter navigating to ${resultHrefs[1]}`
    );

    // 2e. IME composition guard: Enter while composing must not navigate or prevent default
    await navigateAndWait(cdp, `${baseUrl}/`);
    await pressKey(cdp, 'CtrlK');
    await waitFor(cdp, `!document.getElementById('ple-search-modal').hidden`, 2000, 'modal opened for IME test');
    await waitFor(cdp, `document.activeElement?.id === 'ple-search-input'`, 2000, 'input focused for IME test');
    await cdp.eval(`(() => {
      const input = document.getElementById('ple-search-input');
      input.value = 'github';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await waitFor(
      cdp,
      `document.querySelectorAll('#ple-search-results .ple-search-item').length >= 1 && document.getElementById('ple-search-status').textContent.includes('Tìm thấy')`,
      4000,
      'github results rendered for IME test'
    );
    const imeResult = await cdp.eval(`(() => {
      const input = document.getElementById('ple-search-input');
      input.dispatchEvent(new Event('compositionstart', { bubbles: true }));
      const ev = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, isComposing: true });
      Object.defineProperty(ev, 'keyCode', { value: 229 });
      input.dispatchEvent(ev);
      const result = {
        defaultPrevented: ev.defaultPrevented,
        hidden: document.getElementById('ple-search-modal').hidden,
        pathname: location.pathname,
      };
      input.dispatchEvent(new Event('compositionend', { bubbles: true }));
      return result;
    })()`);
    assert.equal(imeResult.defaultPrevented, false, 'IME Enter should not be prevented');
    assert.equal(imeResult.hidden, false, 'IME Enter should not close modal');
    assert.equal(imeResult.pathname, '/', 'IME Enter should not navigate');

    // 2f. Stale query race condition + no navigation to old results while new query is pending
    await navigateAndWait(cdp, `${baseUrl}/`);
    await pressKey(cdp, 'CtrlK');
    await waitFor(cdp, `!document.getElementById('ple-search-modal').hidden`, 2000, 'modal opened for race test');
    await waitFor(cdp, `document.activeElement?.id === 'ple-search-input'`, 2000, 'input focused for race test');
    await cdp.eval(`(() => {
      const input = document.getElementById('ple-search-input');
      input.value = 'ublock';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await waitFor(
      cdp,
      `Array.from(document.querySelectorAll('#ple-search-results .ple-search-item')).some(a => a.getAttribute('href')?.includes('chan-quang-cao-mien-phi-ublock-origin-lite'))`,
      4000,
      'ublock results rendered'
    );

    fragmentGate.hold = true;
    const heldPromise = new Promise((resolve) => {
      fragmentGate.onHold = () => resolve();
    });
    await cdp.eval(`(() => {
      const input = document.getElementById('ple-search-input');
      input.value = 'antigravity';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await Promise.race([
      heldPromise,
      new Promise((_, reject) => setTimeout(() => reject(new Error('Timed out waiting for held Pagefind fragment')), 4000)),
    ]);
    fragmentGate.onHold = null;
    assert.ok(fragmentGate.held.length > 0, 'Expected Query A fragment request to be held');

    // Press Enter while Query A is in flight: must NOT navigate to Query 0 (ublock)!
    await pressKey(cdp, 'Enter');
    await new Promise((r) => setTimeout(r, 150));
    const whilePending = await cdp.eval(`({ pathname: location.pathname, hidden: document.getElementById('ple-search-modal').hidden })`);
    assert.equal(whilePending.pathname, '/', `Enter while new query pending navigated to stale result: ${whilePending.pathname}`);
    assert.equal(whilePending.hidden, false, 'Search modal unexpectedly closed while query pending');

    // Start Query B while Query A fragments are still paused
    fragmentGate.hold = false;
    await cdp.eval(`(() => {
      const input = document.getElementById('ple-search-input');
      input.value = 'Ple Dowload';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await waitFor(
      cdp,
      `document.getElementById('ple-search-status').textContent.includes('Tìm thấy') && Array.from(document.querySelectorAll('#ple-search-results .ple-search-item')).some(a => a.getAttribute('href')?.includes('/products/ple-dowload/'))`,
      4000,
      'Ple Dowload results rendered'
    );
    const queryBHrefs = await cdp.eval(`Array.from(document.querySelectorAll('#ple-search-results .ple-search-item')).map(a => a.getAttribute('href'))`);
    const queryBStatus = await cdp.eval(`document.getElementById('ple-search-status').textContent`);

    // Release delayed Query A fragments and wait for settlement
    const waitingHeld = fragmentGate.waitForAllReleased();
    fragmentGate.releaseAll();
    await waitingHeld;
    await new Promise((r) => setTimeout(r, 150));
    const afterRaceHrefs = await cdp.eval(`Array.from(document.querySelectorAll('#ple-search-results .ple-search-item')).map(a => a.getAttribute('href'))`);
    const afterRaceStatus = await cdp.eval(`document.getElementById('ple-search-status').textContent`);
    assert.deepEqual(
      afterRaceHrefs,
      queryBHrefs,
      `Stale search query overwrote Query B results: before=${JSON.stringify(queryBHrefs)}, after=${JSON.stringify(afterRaceHrefs)}`
    );
    assert.equal(afterRaceStatus, queryBStatus, 'Stale search query overwrote Query B status');
    assert.equal(
      afterRaceHrefs[0],
      '/products/ple-dowload/',
      `Expected Query B top result to be /products/ple-dowload/, got ${JSON.stringify(afterRaceHrefs)}`
    );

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

    // 4. BUG-01 Regression: SHA-256 interactive Web Crypto tool + race conditions + error handling
    await navigateAndWait(cdp, `${baseUrl}/products/sha256-verifier/`);
    const shaOf = (s) => crypto.createHash('sha256').update(s).digest('hex');
    const expectedSha = shaOf('Ple 3.0');
    const actualSha = await cdp.eval(`(async () => {
      const input = document.getElementById('sha-text-input');
      input.value = 'Ple 3.0';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    })()`);
    assert.equal(actualSha, true);
    await waitFor(
      cdp,
      `document.getElementById('sha-output').textContent.trim() === ${JSON.stringify(expectedSha)}`,
      3000,
      'initial SHA-256 text hash'
    );

    await cdp.eval(`(() => {
      const transfer = new DataTransfer();
      transfer.items.add(new File(['Ple 3.0'], 'checksum.txt'));
      document.getElementById('sha-dropzone').dispatchEvent(new DragEvent('drop', { dataTransfer: transfer }));
    })()`);
    await waitFor(
      cdp,
      `document.getElementById('sha-output').textContent.trim() === ${JSON.stringify(expectedSha)} && document.getElementById('sha-meta').textContent.includes('checksum.txt')`,
      3000,
      'dropped file SHA-256 hash'
    );

    // Install deterministic Web Crypto digest gate
    await cdp.eval(`(() => {
      window.__origDigest = crypto.subtle.digest.bind(crypto.subtle);
      window.__digestGate = {
        pausedCount: 0,
        entries: [],
        pauseNext(n) {
          this.pausedCount = n;
        },
        reset() {
          this.pausedCount = 0;
          this.entries = [];
        },
      };
      crypto.subtle.digest = async (alg, buf) => {
        const result = await window.__origDigest(alg, buf);
        if (window.__digestGate.pausedCount > 0) {
          window.__digestGate.pausedCount -= 1;
          let release;
          let finish;
          const gate = new Promise((r) => { release = r; });
          const done = new Promise((r) => { finish = r; });
          const entry = { release, done };
          window.__digestGate.entries.push(entry);
          await gate;
          queueMicrotask(() => finish());
        }
        return result;
      };
    })()`);

    // 4a. File A (slow) -> Text B (fast)
    const shaTextB = shaOf('TEXT_B_FAST');
    await cdp.eval(`(() => {
      window.__digestGate.reset();
      window.__digestGate.pauseNext(1);
      const expected = document.getElementById('sha-expected-input');
      expected.value = ${JSON.stringify(shaTextB)};
      expected.dispatchEvent(new Event('input', { bubbles: true }));
      const transfer = new DataTransfer();
      transfer.items.add(new File(['FILE_A_SLOW'], 'slow-a.bin'));
      document.getElementById('sha-dropzone').dispatchEvent(new DragEvent('drop', { dataTransfer: transfer }));
    })()`);
    await waitFor(cdp, `window.__digestGate.entries.length === 1`, 3000, 'File A digest entered');
    const whileHashingA = await cdp.eval(`({
      copyDisabled: document.getElementById('sha-copy-btn').disabled,
      matchHidden: document.getElementById('sha-match-status').hidden,
    })`);
    assert.equal(whileHashingA.copyDisabled, true, 'BUG-01: copy button stayed enabled while hashing new File A');
    assert.equal(whileHashingA.matchHidden, true, 'BUG-01: stale comparison status stayed visible while hashing new File A');

    await cdp.eval(`(() => {
      const input = document.getElementById('sha-text-input');
      input.value = 'TEXT_B_FAST';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await waitFor(
      cdp,
      `document.getElementById('sha-output').textContent.trim() === ${JSON.stringify(shaTextB)}`,
      3000,
      'Text B hash rendered'
    );
    const afterB = await cdp.eval(`({
      copyDisabled: document.getElementById('sha-copy-btn').disabled,
      matchHidden: document.getElementById('sha-match-status').hidden,
      matchText: document.getElementById('sha-match-status').textContent,
    })`);
    assert.equal(afterB.copyDisabled, false, 'Copy button should be enabled after Text B completes');
    assert.equal(afterB.matchHidden, false, 'Comparison badge should be visible for Text B');
    assert.ok(afterB.matchText.includes('KHỚP CHÍNH XÁC'), `Expected match for Text B, got "${afterB.matchText}"`);

    await cdp.eval(`(async () => {
      const e = window.__digestGate.entries[0];
      e.release();
      await e.done;
      await new Promise((r) => setTimeout(r, 30));
    })()`);
    const afterSlowAResolves = await cdp.eval(`({
      hash: document.getElementById('sha-output').textContent.trim(),
      meta: document.getElementById('sha-meta').textContent,
      matchText: document.getElementById('sha-match-status').textContent,
      matchHidden: document.getElementById('sha-match-status').hidden,
    })`);
    assert.equal(afterSlowAResolves.hash, shaTextB, 'BUG-01: Slow File A overwrote Text B hash');
    assert.ok(afterSlowAResolves.meta.includes('Văn bản UTF-8'), `BUG-01: Slow File A overwrote meta: "${afterSlowAResolves.meta}"`);
    assert.equal(afterSlowAResolves.matchHidden, false, 'Comparison status hidden unexpectedly after stale File A');
    assert.ok(afterSlowAResolves.matchText.includes('KHỚP CHÍNH XÁC'), `Comparison status out of sync: "${afterSlowAResolves.matchText}"`);

    // 4b. File A (slow) -> File B (fast)
    const shaFileB = shaOf('FILE_B_FAST');
    await cdp.eval(`(() => {
      window.__digestGate.reset();
      window.__digestGate.pauseNext(1);
      const expected = document.getElementById('sha-expected-input');
      expected.value = ${JSON.stringify(shaFileB)};
      expected.dispatchEvent(new Event('input', { bubbles: true }));
      const transfer = new DataTransfer();
      transfer.items.add(new File(['FILE_A2_SLOW'], 'slow-a2.bin'));
      document.getElementById('sha-dropzone').dispatchEvent(new DragEvent('drop', { dataTransfer: transfer }));
    })()`);
    await waitFor(cdp, `window.__digestGate.entries.length === 1`, 3000, 'File A2 digest entered');
    const whileHashingA2 = await cdp.eval(`({
      copyDisabled: document.getElementById('sha-copy-btn').disabled,
      matchHidden: document.getElementById('sha-match-status').hidden,
    })`);
    assert.equal(whileHashingA2.copyDisabled, true, 'BUG-01: copy button stayed enabled while hashing File A2');
    assert.equal(whileHashingA2.matchHidden, true, 'BUG-01: stale match badge stayed visible while hashing File A2');

    await cdp.eval(`(() => {
      const transfer = new DataTransfer();
      transfer.items.add(new File(['FILE_B_FAST'], 'fast-b.bin'));
      document.getElementById('sha-dropzone').dispatchEvent(new DragEvent('drop', { dataTransfer: transfer }));
    })()`);
    await waitFor(
      cdp,
      `document.getElementById('sha-output').textContent.trim() === ${JSON.stringify(shaFileB)} && document.getElementById('sha-meta').textContent.includes('fast-b.bin')`,
      3000,
      'File B hash rendered'
    );
    await cdp.eval(`(async () => {
      const e = window.__digestGate.entries[0];
      e.release();
      await e.done;
      await new Promise((r) => setTimeout(r, 30));
    })()`);
    const afterFileA2 = await cdp.eval(`({
      hash: document.getElementById('sha-output').textContent.trim(),
      meta: document.getElementById('sha-meta').textContent,
      matchText: document.getElementById('sha-match-status').textContent,
    })`);
    assert.equal(afterFileA2.hash, shaFileB, 'BUG-01: Slow File A2 overwrote File B hash');
    assert.ok(afterFileA2.meta.includes('fast-b.bin'), `BUG-01: Slow File A2 overwrote meta: "${afterFileA2.meta}"`);
    assert.ok(afterFileA2.matchText.includes('KHỚP CHÍNH XÁC'), 'File B comparison badge should match');

    // 4c. Text A (slow) -> Text B (slow) -> Clear
    await cdp.eval(`(() => {
      window.__digestGate.reset();
      window.__digestGate.pauseNext(2);
      const input = document.getElementById('sha-text-input');
      input.value = 'TEXT_A';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.value = 'TEXT_B';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    await waitFor(cdp, `window.__digestGate.entries.length === 2`, 3000, 'Text A and B digests entered');
    await cdp.eval(`(() => {
      const input = document.getElementById('sha-text-input');
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
    const afterClear = await cdp.eval(`({
      output: document.getElementById('sha-output').textContent.trim(),
      copyDisabled: document.getElementById('sha-copy-btn').disabled,
      matchHidden: document.getElementById('sha-match-status').hidden,
    })`);
    assert.equal(afterClear.output, 'Chưa có dữ liệu đầu vào.', 'Clear did not reset output');
    assert.equal(afterClear.copyDisabled, true, 'Clear did not disable copy button');
    assert.equal(afterClear.matchHidden, true, 'Clear did not hide match status');

    await cdp.eval(`(async () => {
      for (const e of window.__digestGate.entries) e.release();
      await Promise.all(window.__digestGate.entries.map((e) => e.done));
      await new Promise((r) => setTimeout(r, 30));
    })()`);
    const afterClearSettled = await cdp.eval(`({
      output: document.getElementById('sha-output').textContent.trim(),
      copyDisabled: document.getElementById('sha-copy-btn').disabled,
      matchHidden: document.getElementById('sha-match-status').hidden,
    })`);
    assert.equal(afterClearSettled.output, 'Chưa có dữ liệu đầu vào.', 'BUG-01: Old pending text hash reappeared after clear');
    assert.equal(afterClearSettled.copyDisabled, true, 'BUG-01: Copy button re-enabled after clear');
    assert.equal(afterClearSettled.matchHidden, true, 'BUG-01: Match badge reappeared after clear');

    // 4d. Error handling: file read failure and clipboard write failure
    const errorHandled = await cdp.eval(`(async () => {
      crypto.subtle.digest = window.__origDigest;
      const origArrayBuffer = File.prototype.arrayBuffer;
      File.prototype.arrayBuffer = async () => { throw new Error('Simulated read failure'); };
      try {
        const transfer = new DataTransfer();
        transfer.items.add(new File(['fail'], 'broken.bin'));
        document.getElementById('sha-dropzone').dispatchEvent(new DragEvent('drop', { dataTransfer: transfer }));
        await new Promise((r) => setTimeout(r, 100));
      } finally {
        File.prototype.arrayBuffer = origArrayBuffer;
      }
      const afterFileErr = {
        copyDisabled: document.getElementById('sha-copy-btn').disabled,
        matchHidden: document.getElementById('sha-match-status').hidden,
        output: document.getElementById('sha-output').textContent.trim(),
      };

      const input = document.getElementById('sha-text-input');
      input.value = 'Clipboard Test';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 100));
      const hashBeforeCopy = document.getElementById('sha-output').textContent.trim();

      const clipboard = navigator.clipboard;
      const origWrite = clipboard?.writeText?.bind(clipboard);
      if (clipboard && origWrite) {
        Object.defineProperty(clipboard, 'writeText', {
          configurable: true,
          value: async () => { throw new Error('Clipboard denied'); },
        });
      }
      try {
        document.getElementById('sha-copy-btn').click();
        await new Promise((r) => setTimeout(r, 100));
      } finally {
        if (clipboard && origWrite) {
          Object.defineProperty(clipboard, 'writeText', {
            configurable: true,
            value: origWrite,
          });
        }
      }
      return {
        afterFileErr,
        hashBeforeCopy,
        hashAfterCopy: document.getElementById('sha-output').textContent.trim(),
        copyBtnText: document.getElementById('sha-copy-btn').textContent.trim(),
      };
    })()`);
    assert.equal(errorHandled.afterFileErr.copyDisabled, true, 'Copy button should stay disabled after file read error');
    assert.equal(errorHandled.afterFileErr.matchHidden, true, 'Match status should stay hidden after file read error');
    assert.equal(errorHandled.hashAfterCopy, errorHandled.hashBeforeCopy, 'Clipboard error corrupted displayed hash');
    assert.equal(errorHandled.hashAfterCopy, shaOf('Clipboard Test'), 'SHA-256 hash mismatch before clipboard error check');

    // Clear console/network errors accumulated before responsive checks? No, keep all and assert zero!
    // 5. BUG-02 Regression: Responsive zero horizontal overflow across all sitemap pages + 404 + /tags/
    const routes = await readSitemapRoutes();
    const viewports = [
      320, 360, 375, 390, 414, 480, 600, 720, 767, 768, 780, 800, 820, 834, 850,
      852, 853, 864, 880, 900, 960, 1023, 1024, 1280, 1366, 1440, 1536, 1920, 2560,
    ];
    const themeWidths = new Set([320, 768, 800, 850, 852, 853, 1024, 1440]);
    let responsiveChecks = 0;

    async function assertViewportLayout(route, width, modeLabel) {
      const m = await cdp.eval(`(() => {
        const doc = document.documentElement;
        const cw = doc.clientWidth;
        const sw = doc.scrollWidth;
        const h = document.querySelector('.ple-header')?.getBoundingClientRect() || null;
        const f = document.querySelector('.ple-footer')?.getBoundingClientRect() || null;
        const brand = document.querySelector('.ple-brand')?.getBoundingClientRect() || null;
        const nav = document.querySelector('.ple-nav')?.getBoundingClientRect() || null;
        const actions = document.querySelector('.ple-header-actions')?.getBoundingClientRect() || null;
        let overlap = false;
        if (brand && actions) {
          if (nav && nav.width > 0) {
            if (brand.right > nav.left + 1 || nav.right > actions.left + 1) overlap = true;
          } else if (brand.right > actions.left + 1) {
            overlap = true;
          }
        }
        return {
          cw,
          sw,
          hLeft: h ? h.left : 0,
          hRight: h ? h.right : 0,
          fLeft: f ? f.left : 0,
          fRight: f ? f.right : 0,
          overlap,
        };
      })()`);
      assert.ok(
        m.sw <= m.cw + 1,
        `Horizontal overflow on ${route} at ${width}px (${modeLabel}): scrollWidth=${m.sw} > clientWidth=${m.cw}`
      );
      assert.ok(
        m.hLeft >= -1 && m.hRight <= m.cw + 1,
        `Header overflow on ${route} at ${width}px (${modeLabel}): left=${m.hLeft.toFixed(1)}, right=${m.hRight.toFixed(1)}, clientWidth=${m.cw}`
      );
      assert.ok(
        m.fLeft >= -1 && m.fRight <= m.cw + 1,
        `Footer overflow on ${route} at ${width}px (${modeLabel}): left=${m.fLeft.toFixed(1)}, right=${m.fRight.toFixed(1)}, clientWidth=${m.cw}`
      );
      assert.equal(m.overlap, false, `Header items overlap on ${route} at ${width}px (${modeLabel})`);
      responsiveChecks += 1;
    }

    for (const route of routes) {
      await navigateAndWait(cdp, `${baseUrl}${route}`);
      for (const width of viewports) {
        await cdp.send('Emulation.setDeviceMetricsOverride', {
          width,
          height: 900,
          deviceScaleFactor: 1,
          mobile: width < 768,
        });
        await assertViewportLayout(route, width, 'default');
        if (width === 768) {
          await cdp.send('Emulation.setDeviceMetricsOverride', {
            width: 768,
            height: 1024,
            deviceScaleFactor: 1,
            mobile: true,
          });
          await assertViewportLayout(route, 768, 'mobile-ua');
        }
        if (themeWidths.has(width)) {
          await cdp.send('Emulation.setDeviceMetricsOverride', {
            width,
            height: 900,
            deviceScaleFactor: 1,
            mobile: width < 768,
          });
          const flippedMode = await cdp.eval(`(() => {
            const html = document.documentElement;
            const wasDark = html.classList.contains('dark');
            html.classList.toggle('dark', !wasDark);
            return wasDark ? 'light' : 'dark';
          })()`);
          await assertViewportLayout(route, width, flippedMode);
          await cdp.eval(`document.documentElement.classList.toggle('dark', ${flippedMode === 'light'})`);
        }
      }
    }

    const runtimeErrors = cdp.events.filter((e) => e.method === 'Runtime.exceptionThrown');
    assert.equal(runtimeErrors.length, 0, `Uncaught browser exceptions: ${JSON.stringify(runtimeErrors)}`);

    const consoleErrors = cdp.events.filter(
      (e) => e.method === 'Runtime.consoleAPICalled' && e.params?.type === 'error'
    );
    assert.equal(consoleErrors.length, 0, `Console errors: ${JSON.stringify(consoleErrors)}`);

    const failedLoads = cdp.events.filter(
      (e) => e.method === 'Network.loadingFailed' && e.params?.errorText !== 'net::ERR_ABORTED'
    );
    assert.equal(failedLoads.length, 0, `Failed network resources: ${JSON.stringify(failedLoads)}`);

    console.log(
      `[verify-search] Passed: ${queries.length} Pagefind queries (accented & unaccented), BUG-03 search modal keyboard/IME/race suite, dark/light toggle, BUG-01 SHA-256 race & error suite, and ${responsiveChecks} responsive checks across ${routes.length} routes.`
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
