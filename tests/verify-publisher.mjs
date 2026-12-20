import { test } from 'node:test';
import assert from 'node:assert/strict';
import yaml from 'js-yaml';
import { validatePost, postScope, preservePostIdentity, assertGreenChecks } from '../scripts/article-publisher.mjs';

const relative = 'content/posts/2026-12-20-test-fixture.md';
const now = Date.parse('2026-12-20T14:00:00+07:00');
const meta = {
  title: 'Test fixture', description: 'Fixture for validation only',
  slug: 'test-fixture', date: '2026-12-20T12:00:00+07:00',
  lastmod: '2026-12-20T12:00:00+07:00', draft: false, featured: false,
  categories: ['Kỹ thuật'], tags: ['test'], showComments: true,
};
const body = 'Test body.\n\n## Nguồn tham khảo\n\n- [Hugo](https://gohugo.io/)';
const make = (overrides = {}, text = body) => `---\n${yaml.dump({ ...meta, ...overrides })}---\n${text}\n`;
const check = (overrides = {}, text = body, others = [], file = relative) => validatePost(file, make(overrides, text), others, now);

test('accept valid post, reject draft, future dates and invalid calendars', () => {
  assert.equal(check().slug, meta.slug);
  assert.throws(() => check({ draft: true }), /draft/);
  assert.equal(validatePost(relative, make({ draft: true }), [], now, true).draft, true);
  assert.throws(() => check({ date: '2026-12-20T15:00:00+07:00' }), /future/);
  assert.throws(() => check({ date: '2026-02-30T12:00:00+07:00' }), /calendar/);
  assert.throws(() => check({ lastmod: '2026-12-19T12:00:00+07:00' }), /precedes/);
});
test('reject malformed metadata, paths and duplicate content', () => {
  assert.throws(() => check({ title: '' }), /title/);
  assert.throws(() => check({ slug: 'bad slug' }), /Slug/);
  assert.throws(() => check({ tags: 'test' }), /tags/);
  assert.throws(() => check({}, body, [], '../test.md'), /content\/posts/);
  assert.throws(() => check({}, body, [{ slug: meta.slug }]), /Duplicate slug/);
  assert.throws(() => check({}, body, [{ title: meta.title }]), /Duplicate title/);
  assert.throws(() => check({ url: '/unexpected/' }), /route/);
  assert.throws(() => check({ aliases: ['/posts/other/'] }), /legacy article alias/);
});
test('reject articles without source links, empty body or Liquid', () => {
  assert.throws(() => check({}, 'No source'), /Nguồn tham khảo/);
  assert.throws(() => check({}, ''), /Empty article/);
  assert.throws(() => check({}, body + '\n{% invalid'), /Liquid/);
});
test('publishing only accepts the target article and its images', () => {
  const image = 'static/images/posts/test-fixture/cover.webp';
  const scope = status => postScope(status, relative, meta.slug);
  assert.deepEqual(scope(`?? ${relative}\0`), { files: [relative], isNew: true });
  assert.deepEqual(scope(` M ${relative}\0?? ${image}\0`), { files: [relative, image], isNew: false });
  assert.throws(() => scope(`?? ${relative}\0 M README.md\0`), /Only/);
  assert.throws(() => scope(`A  ${relative}\0`), /Only/);
  assert.throws(() => scope(` D ${relative}\0`), /Only/);
  assert.throws(() => scope(`?? ${relative}\0?? static/images/posts/another/cover.webp\0`), /Only/);
  assert.throws(() => scope(`?? ${relative}\0?? static/images/posts/test-fixture/unsafe.svg\0`), /Only/);
  assert.throws(() => scope(`?? ${image}\0`), /requested article/);
});
test('updates retain original URL, date and aliases', () => {
  const original = { ...meta, aliases: ['/bai-viet/test-fixture/'] };
  assert.doesNotThrow(() => preservePostIdentity({ ...original, title: 'Updated title' }, original));
  assert.throws(() => preservePostIdentity({ ...original, slug: 'other' }, original), /slug/);
  assert.throws(() => preservePostIdentity({ ...original, date: 'another date' }, original), /date/);
  assert.throws(() => preservePostIdentity({ ...original, aliases: [] }, original), /aliases/);
  assert.throws(() => preservePostIdentity({ ...original, lastmod: '2026-12-19T12:00:00+07:00' }, original), /lastmod/);
});
test('merge gate requires CI Verification and no failing or pending checks', () => {
  const ci = { workflow: 'CI Verification', name: 'build-and-test', bucket: 'pass' };
  assert.doesNotThrow(() => assertGreenChecks([ci]));
  assert.throws(() => assertGreenChecks([]), /not green/);
  assert.throws(() => assertGreenChecks([{ ...ci, bucket: 'pending' }]), /not green/);
  assert.throws(() => assertGreenChecks([ci, { bucket: 'fail' }]), /not successful/);
  assert.throws(() => assertGreenChecks([ci, { bucket: 'pending' }]), /not successful/);
});
