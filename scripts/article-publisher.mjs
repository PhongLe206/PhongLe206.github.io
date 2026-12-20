import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import yaml from 'js-yaml';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'PhongLe206/PhongLe206.github.io';
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const POST = /^content\/posts\/(\d{4}-\d{2}-\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;
const DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+07:00$/;

export function parsePost(raw) {
  const match = raw.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/);
  assert.ok(match, 'Missing YAML front matter');
  const meta = yaml.load(match[1], { schema: yaml.JSON_SCHEMA });
  assert.ok(meta && typeof meta === 'object' && !Array.isArray(meta), 'Invalid YAML front matter');
  return { meta, body: match[2] };
}

function validateDateField(value, field, now) {
  const timestamp = Date.parse(value);
  assert.ok(typeof value === 'string' && DATE.test(value) && Number.isFinite(timestamp) && timestamp <= now, `Invalid or future ${field}; use +07:00`);
  const local = new Date(timestamp + 7 * 3600000).toISOString().slice(0, 19);
  assert.equal(local, value.slice(0, 19), `Invalid calendar date in ${field}`);
  return timestamp;
}

export function validatePost(relative, raw, existing = [], now = Date.now(), allowDraft = false) {
  const filename = relative.match(POST);
  assert.ok(filename, 'Use content/posts/YYYY-MM-DD-slug.md');
  const { meta, body } = parsePost(raw);
  for (const field of ['title', 'description', 'date']) {
    assert.ok(typeof meta[field] === 'string' && meta[field].trim(), `Missing or invalid ${field}`);
  }
  const slug = meta.slug ?? filename[2];
  assert.ok(typeof slug === 'string' && SLUG.test(slug) && slug === filename[2], 'Slug must match filename');
  const dateTs = validateDateField(meta.date, 'date', now);
  assert.equal(meta.date.slice(0, 10), filename[1], 'Filename date must match date');
  if (meta.lastmod !== undefined) {
    const lastmodTs = validateDateField(meta.lastmod, 'lastmod', now);
    assert.ok(lastmodTs >= dateTs, 'lastmod precedes date');
  }
  const draft = meta.draft ?? false;
  assert.equal(typeof draft, 'boolean', 'draft must be boolean');
  assert.ok(allowDraft || !draft, 'draft must be false for publishing');
  for (const field of ['featured', 'math', 'mermaid']) {
    if (meta[field] !== undefined) assert.equal(typeof meta[field], 'boolean', `${field} must be boolean`);
  }
  assert.ok(Array.isArray(meta.tags) && meta.tags.length > 0 && meta.tags.every(v => typeof v === 'string' && v.trim()), 'tags must be a nonempty list');
  assert.ok(body.trim(), 'Empty article');
  assert.ok(!/\{\{|\{%/.test(raw), 'Unexpected Liquid tag');
  assert.ok(!meta.url && !meta.outputs && !meta.type && !meta.layout, 'Do not override the standard post route or layout');
  if (meta.aliases !== undefined) {
    assert.ok(Array.isArray(meta.aliases) && meta.aliases.every(a => typeof a === 'string' && a.startsWith('/')), 'aliases must be root-relative paths');
  }
  for (const other of existing) {
    assert.notEqual(other.slug, slug, `Duplicate slug: ${slug}`);
    assert.notEqual(String(other.title || '').trim().toLowerCase(), meta.title.trim().toLowerCase(), 'Duplicate title');
  }
  return { ...meta, slug, draft };
}

function insideFile(relative) {
  const absolute = path.resolve(ROOT, relative);
  const rel = path.relative(ROOT, absolute);
  assert.ok(rel && !rel.startsWith('..') && !path.isAbsolute(rel), 'Path outside repo');
  let current = ROOT;
  for (const segment of rel.split(path.sep)) {
    current = path.join(current, segment);
    assert.ok(!fs.lstatSync(current).isSymbolicLink(), 'Symlinks are not allowed');
  }
  assert.ok(fs.statSync(absolute).isFile(), 'Not a regular file');
  return absolute;
}

function inspect(relative, allowDraft = false) {
  const raw = fs.readFileSync(insideFile(relative), 'utf8');
  const others = fs.readdirSync(path.join(ROOT, 'content/posts'), { withFileTypes: true })
    .filter(e => e.isFile() && e.name.endsWith('.md') && e.name !== '_index.md' && `content/posts/${e.name}` !== relative)
    .map(e => {
      const { meta } = parsePost(fs.readFileSync(insideFile(`content/posts/${e.name}`), 'utf8'));
      const slug = meta.slug || e.name.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
      return { ...meta, slug };
    });
  return validatePost(relative, raw, others, Date.now(), allowDraft);
}

function resolveGh() {
  if (process.platform === 'win32') {
    const winDefault = 'C:\\Program Files\\GitHub CLI\\gh.exe';
    if (fs.existsSync(winDefault)) return winDefault;
  }
  return 'gh';
}

function command(exe, args, { capture = true, timeout = 120000 } = {}) {
  return execFileSync(exe, args, {
    cwd: ROOT, encoding: 'utf8', timeout,
    stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit',
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GH_PROMPT_DISABLED: '1' },
  });
}
const git = (...args) => command('git', args);
const gh = (...args) => command(resolveGh(), args);
const ghRepo = (...args) => gh(...args, '--repo', REPO);
function npmRun(name) {
  assert.ok(process.env.npm_execpath, 'Run this command via npm');
  command(process.execPath, [process.env.npm_execpath, 'run', name], { capture: false, timeout: 600000 });
}

export function postScope(status, relative, slug) {
  const entries = status.split('\0').filter(Boolean);
  const files = [];
  const imagePrefix = `static/images/posts/${slug}/`;
  let postStatus;
  for (const entry of entries) {
    const code = entry.slice(0, 2);
    const name = entry.slice(3);
    const image = name.startsWith(imagePrefix) && /^[a-z0-9][a-z0-9_-]*\.(png|jpe?g|webp|avif|gif)$/.test(name.slice(imagePrefix.length));
    assert.ok(['??', ' M'].includes(code) && (name === relative || image), 'Only the requested unstaged article and its scoped images may change; commit other work separately');
    if (name === relative) postStatus = code;
    files.push(name);
  }
  assert.ok(postStatus, 'The requested article must be new or modified');
  return { files: files.sort(), isNew: postStatus === '??' };
}

export function preservePostIdentity(meta, previous, filenameSlug) {
  const nextSlug = meta.slug ?? filenameSlug;
  const prevSlug = previous.slug ?? filenameSlug;
  assert.equal(nextSlug, prevSlug, 'Keep the original slug when updating an article');
  assert.equal(meta.date, previous.date, 'Keep the original publication date');
  assert.deepEqual(meta.aliases || [], previous.aliases || [], 'Keep existing article aliases');
  if (meta.lastmod !== undefined) {
    assert.ok(Date.parse(meta.lastmod) >= Date.parse(previous.lastmod || previous.date), 'Do not move lastmod backwards');
  }
}

function fingerprints(files) {
  return files.map(file => createHash('sha256').update(fs.readFileSync(insideFile(file))).digest('hex'));
}

export function assertGreenChecks(checks) {
  assert.ok(checks.some(c => c.workflow === 'CI Verification' && c.name === 'build-and-test' && c.bucket === 'pass'), 'CI Verification / build-and-test not green');
  assert.ok(checks.every(c => c.bucket === 'pass' || c.bucket === 'skipping'), 'A PR check is not successful');
}

function currentPR(url, head, state = 'OPEN') {
  const pr = JSON.parse(ghRepo('pr', 'view', url, '--json', 'headRefOid,baseRefName,state,isDraft,statusCheckRollup,mergeCommit'));
  assert.equal(pr.headRefOid, head, 'PR head changed after validation');
  assert.ok(pr.baseRefName === 'main' && pr.state === state && !pr.isDraft, 'Unexpected PR state');
  return pr;
}

async function waitForChecks(url, head) {
  for (let i = 0; i < 24; i++) {
    if (currentPR(url, head).statusCheckRollup?.length) {
      command(resolveGh(), ['pr', 'checks', url, '--watch', '--repo', REPO], { capture: false, timeout: 900000 });
      assertGreenChecks(JSON.parse(ghRepo('pr', 'checks', url, '--json', 'name,workflow,bucket')));
      currentPR(url, head);
      return;
    }
    await delay(5000);
  }
  throw new Error('CI has not started; leave the PR open and check GitHub Actions');
}

async function confirmDeployment(url, head, slug) {
  const pr = JSON.parse(ghRepo('pr', 'view', url, '--json', 'state,mergeCommit'));
  assert.ok(pr.state === 'MERGED' && pr.mergeCommit?.oid, 'PR merge is still pending; check GitHub');
  const sha = pr.mergeCommit.oid;
  for (let i = 0; i < 24; i++) {
    const runs = JSON.parse(ghRepo('run', 'list', '--workflow', 'deploy.yml', '--commit', sha, '--event', 'push', '--json', 'databaseId,headSha,url', '--limit', '5'));
    const run = runs.find(item => item.headSha === sha);
    if (run) {
      console.log(`[publisher] Deployment: ${run.url}`);
      command(resolveGh(), ['run', 'watch', String(run.databaseId), '--exit-status', '--repo', REPO], { capture: false, timeout: 900000 });
      const live = `https://phongle206.github.io/posts/${slug}/`;
      const response = await fetch(live, { method: 'HEAD', signal: AbortSignal.timeout(15000), cache: 'no-store' });
      assert.ok(response.ok && new URL(response.url).pathname === `/posts/${slug}/`, `Cannot verify article URL: ${live}`);
      console.log(`[publisher] Published: ${live}`);
      return;
    }
    await delay(5000);
  }
  throw new Error(`PR ${head.slice(0, 7)} merged; deployment has not appeared yet`);
}

async function publish(relative, meta, merge) {
  assert.match(git('remote', 'get-url', 'origin').trim(), /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)PhongLe206\/PhongLe206\.github\.io(?:\.git)?$/i, 'Unexpected origin repository');
  assert.match(git('remote', 'get-url', '--push', 'origin').trim(), /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)PhongLe206\/PhongLe206\.github\.io(?:\.git)?$/i, 'Unexpected push destination');
  const current = git('branch', '--show-current').trim();
  const postBranch = `posts/${meta.slug}-`;
  assert.ok(current === 'main' || (current.startsWith(postBranch) && /^\d{14}$/.test(current.slice(postBranch.length))), 'Start on main or a dedicated posts/slug-YYYYMMDDHHMMSS branch');
  const branch = current === 'main' ? postBranch + new Date().toISOString().replace(/\D/g, '').slice(0, 14) : current;
  const scope = postScope(git('status', '--porcelain=v1', '-z', '--untracked-files=all'), relative, meta.slug);
  const checksums = fingerprints(scope.files);
  if (!scope.isNew) preservePostIdentity(meta, parsePost(git('show', `HEAD:${relative}`)).meta, meta.slug);
  gh('auth', 'status', '--hostname', 'github.com');
  git('fetch', 'origin', 'main');
  assert.equal(git('rev-parse', 'HEAD').trim(), git('rev-parse', 'origin/main').trim(), 'Branch must start at current origin/main; update main safely first');
  if (current === 'main') git('switch', '-c', branch);
  npmRun('build');
  npmRun('test');
  inspect(relative);
  assert.ok(fs.existsSync(path.join(ROOT, 'public', 'posts', meta.slug, 'index.html')), 'Published page missing from build');
  assert.deepEqual(postScope(git('status', '--porcelain=v1', '-z', '--untracked-files=all'), relative, meta.slug), scope, 'Changes have expanded during testing');
  assert.deepEqual(fingerprints(scope.files), checksums, 'Article or images changed during testing; rerun validation');
  git('add', '--', ...scope.files);
  assert.deepEqual(git('diff', '--cached', '--name-only', '-z').split('\0').filter(Boolean).sort(), scope.files, 'Unexpected staged files');
  git('commit', '-m', `docs(posts): ${scope.isNew ? 'add' : 'update'} ${meta.slug}`);
  const head = git('rev-parse', 'HEAD').trim();
  git('push', '-u', 'origin', branch);
  const url = ghRepo('pr', 'create', '--base', 'main', '--head', branch,
    '--title', meta.title, '--body', 'Article publication. Local build and tests passed. Merge only after CI Verification succeeds.').trim();
  console.log(`[publisher] PR: ${url}`);
  if (!merge) return;
  await waitForChecks(url, head);
  ghRepo('pr', 'merge', url, '--squash', '--match-head-commit', head);
  console.log('[publisher] Merge requested. Waiting for GitHub Pages deployment.');
  await confirmDeployment(url, head, meta.slug);
}

async function main() {
  const [mode, file, ...flags] = process.argv.slice(2);
  assert.ok(['check', 'publish'].includes(mode) && file && (flags.length === 0 || (mode === 'publish' && flags.length === 1 && flags[0] === '--pr-only')),
    'Usage: npm run article:check -- content/posts/YYYY-MM-DD-slug.md | npm run article:publish -- <file> [--pr-only]');
  const relative = file.replaceAll('\\', '/');
  assert.ok(POST.test(relative), 'Use the exact relative path inside content/posts');
  const meta = inspect(relative, mode === 'check');
  console.log(`[publisher] Valid: ${relative} -> /posts/${meta.slug}/`);
  if (mode === 'publish') await publish(relative, meta, !flags.includes('--pr-only'));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error('[publisher] Stopped:', error.message);
    process.exitCode = 1;
  });
}
