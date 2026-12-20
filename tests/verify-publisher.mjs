import test from 'node:test';
import assert from 'node:assert/strict';
import { assertGreenChecks, postScope, preservePostIdentity, validatePost } from '../scripts/article-publisher.mjs';

const FILE = 'content/posts/2026-12-20-minimal-post.md';
const NOW = Date.parse('2026-12-20T12:00:00+07:00');
const make = (front = {}, body = '\nNội dung bài viết hợp lệ.\n') => {
  const meta = {
    title: 'Bài viết tối giản',
    date: '2026-12-20T10:00:00+07:00',
    description: 'Mô tả ngắn gọn.',
    tags: ['ai', 'cong-nghe'],
    ...front,
  };
  return `---\n${Object.entries(meta).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n')}\n---${body}`;
};

test('accept minimal post without optional fields; reject draft when publishing and future dates', () => {
  const meta = validatePost(FILE, make(), [], NOW);
  assert.equal(meta.slug, 'minimal-post');
  assert.equal(meta.draft, false);
  assert.equal(validatePost(FILE, make({ draft: true }), [], NOW, true).draft, true);
  assert.throws(() => validatePost(FILE, make({ draft: true }), [], NOW), /draft/);
  assert.throws(() => validatePost(FILE, make({ date: '2026-12-20T13:00:00+07:00' }), [], NOW), /future/);
  assert.throws(() => validatePost('content/posts/2026-02-30-minimal-post.md', make({ date: '2026-02-30T10:00:00+07:00' }), [], NOW), /Invalid/);
});

test('reject malformed metadata, route overrides, empty body, Liquid and duplicates', () => {
  assert.throws(() => validatePost(FILE, make({ slug: 'khac' }), [], NOW), /Slug/);
  assert.throws(() => validatePost(FILE, make({ tags: [] }), [], NOW), /tags/);
  assert.throws(() => validatePost(FILE, make({ layout: 'single' }), [], NOW), /layout/);
  assert.throws(() => validatePost(FILE, make({}, ''), [], NOW), /Empty/);
  assert.throws(() => validatePost(FILE, make({}, '\n{{ .Title }}\n'), [], NOW), /Liquid/);
  assert.throws(() => validatePost(FILE, make(), [{ slug: 'minimal-post', title: 'Khác' }], NOW), /Duplicate slug/);
  assert.throws(() => validatePost(FILE, make(), [{ slug: 'khac', title: 'bài viết tối giản' }], NOW), /Duplicate title/);
});

test('publishing only accepts the target article and its images', () => {
  const img = 'static/images/posts/minimal-post/cover.webp';
  assert.deepEqual(postScope(`?? ${FILE}\0?? ${img}\0`, FILE, 'minimal-post'), { files: [FILE, img].sort(), isNew: true });
  assert.throws(() => postScope(`?? ${FILE}\0 M package.json\0`, FILE, 'minimal-post'), /scoped/);
});

test('updates retain original slug, date, aliases and non-decreasing lastmod', () => {
  const prev = { slug: 'minimal-post', date: '2026-12-20T10:00:00+07:00', lastmod: '2026-12-20T11:00:00+07:00', aliases: ['/bai-viet/minimal-post/'] };
  assert.doesNotThrow(() => preservePostIdentity({ date: prev.date, lastmod: '2026-12-20T12:00:00+07:00', aliases: prev.aliases }, prev, 'minimal-post'));
  assert.throws(() => preservePostIdentity({ slug: 'other', date: prev.date, aliases: prev.aliases }, prev, 'minimal-post'), /slug/);
  assert.throws(() => preservePostIdentity({ date: '2026-12-19T10:00:00+07:00', aliases: prev.aliases }, prev, 'minimal-post'), /date/);
  assert.throws(() => preservePostIdentity({ date: prev.date, aliases: [] }, prev, 'minimal-post'), /aliases/);
  assert.throws(() => preservePostIdentity({ date: prev.date, lastmod: '2026-12-20T10:30:00+07:00', aliases: prev.aliases }, prev, 'minimal-post'), /lastmod/);
});

test('merge gate requires CI Verification and no failing or pending checks', () => {
  assert.doesNotThrow(() => assertGreenChecks([{ workflow: 'CI Verification', name: 'build-and-test', bucket: 'pass' }]));
  assert.throws(() => assertGreenChecks([{ workflow: 'Other', name: 'lint', bucket: 'pass' }]), /CI Verification/);
  assert.throws(() => assertGreenChecks([{ workflow: 'CI Verification', name: 'build-and-test', bucket: 'pass' }, { workflow: 'Other', name: 'lint', bucket: 'fail' }]), /not successful/);
});
