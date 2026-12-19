import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanUrl, formatLink, tidyTitle } from '../extension/lib/clean.js';

test('removes utm and click ids, keeps real parameters', () => {
  const r = cleanUrl('https://example.com/post?id=42&utm_source=newsletter&utm_medium=email&fbclid=abc&page=2');
  assert.equal(r.url, 'https://example.com/post?id=42&page=2');
  assert.deepEqual(r.removed.sort(), ['fbclid', 'utm_medium', 'utm_source']);
  assert.equal(r.changed, true);
});

test('drops the trailing ? when every parameter was tracking', () => {
  assert.equal(cleanUrl('https://example.com/a?gclid=1&utm_campaign=x').url, 'https://example.com/a');
});

test('keeps the hash and drops an empty query before it', () => {
  assert.equal(cleanUrl('https://example.com/a?utm_source=x#section-2').url, 'https://example.com/a#section-2');
});

test('leaves a clean URL untouched', () => {
  const r = cleanUrl('https://example.com/docs?q=hello+world');
  assert.equal(r.url, 'https://example.com/docs?q=hello+world');
  assert.equal(r.changed, false);
  assert.deepEqual(r.removed, []);
});

test('parameter names are matched case-insensitively', () => {
  assert.equal(cleanUrl('https://example.com/?UTM_Source=x&FBCLID=y&a=1').url, 'https://example.com/?a=1');
});

test('site-specific: YouTube si is removed, t (timestamp) is kept', () => {
  assert.equal(cleanUrl('https://youtu.be/dQw4w9WgXcQ?si=AbC123&t=42').url, 'https://youtu.be/dQw4w9WgXcQ?t=42');
});

test('site-specific: "s" survives on sites other than X/Twitter', () => {
  assert.equal(cleanUrl('https://example.com/search?s=shoes').url, 'https://example.com/search?s=shoes');
  assert.equal(cleanUrl('https://x.com/user/status/1?s=20&t=abc').url, 'https://x.com/user/status/1');
});

test('Amazon product links shrink to /dp/ASIN', () => {
  const r = cleanUrl('https://www.amazon.it/Some-Long-Product-Name/dp/B0ABCDEF12/ref=sr_1_3?crid=X&keywords=mouse&qid=1&sr=8-3');
  assert.equal(r.url, 'https://www.amazon.it/dp/B0ABCDEF12');
  // Variant selection survives.
  assert.equal(cleanUrl('https://www.amazon.com/x/dp/B0ABCDEF12?th=1&keywords=a').url, 'https://www.amazon.com/dp/B0ABCDEF12?th=1');
});

test('Amazon shortening can be turned off', () => {
  const r = cleanUrl('https://www.amazon.com/Thing/dp/B0ABCDEF12/ref=x', { shortenAmazon: false });
  assert.equal(r.url, 'https://www.amazon.com/Thing/dp/B0ABCDEF12/ref=x');
});

test('unwraps Google and Facebook redirect links, then cleans the target', () => {
  const g = cleanUrl('https://www.google.com/url?sa=t&q=https%3A%2F%2Fexample.com%2Fa%3Futm_source%3Dg%26id%3D1&ved=xyz');
  assert.equal(g.url, 'https://example.com/a?id=1');
  assert.equal(g.unwrapped, true);
  const f = cleanUrl('https://l.facebook.com/l.php?u=https%3A%2F%2Fexample.org%2F%3Ffbclid%3Dz&h=AT0');
  assert.equal(f.url, 'https://example.org/');
});

test('redirect unwrapping can be turned off', () => {
  const u = 'https://www.google.com/url?q=https%3A%2F%2Fexample.com%2F';
  assert.equal(cleanUrl(u, { unwrapRedirects: false }).url, u);
});

test('strips scroll-to-text fragments but keeps normal anchors', () => {
  assert.equal(cleanUrl('https://example.com/a#:~:text=hello%20world').url, 'https://example.com/a');
  assert.equal(cleanUrl('https://example.com/a#intro:~:text=hi').url, 'https://example.com/a#intro');
});

test('extra parameters from settings are removed', () => {
  const r = cleanUrl('https://shop.example/p?aff=me&color=red&src=ad', { extraParams: 'aff, src' });
  assert.equal(r.url, 'https://shop.example/p?color=red');
});

test('non-http URLs are returned unchanged', () => {
  for (const u of ['chrome://extensions/', 'mailto:a@b.c?utm_source=x', 'not a url']) {
    assert.equal(cleanUrl(u).url, u);
  }
});

test('markdown escapes brackets in the title and parentheses in the URL', () => {
  const out = formatLink('markdown', { title: 'Array [1] tips', url: 'https://en.wikipedia.org/wiki/Mercury_(planet)' });
  assert.equal(out.text, '[Array \\[1\\] tips](https://en.wikipedia.org/wiki/Mercury_%28planet%29)');
});

test('html and rich formats escape the title', () => {
  const link = { title: 'Tom & Jerry <3', url: 'https://example.com/?a=1&b=2' };
  assert.equal(formatLink('html', link).text, '<a href="https://example.com/?a=1&amp;b=2">Tom &amp; Jerry &lt;3</a>');
  const rich = formatLink('rich', link);
  assert.equal(rich.html, '<a href="https://example.com/?a=1&amp;b=2">Tom &amp; Jerry &lt;3</a>');
  assert.equal(rich.text, 'Tom & Jerry <3\nhttps://example.com/?a=1&b=2');
});

test('custom template fills placeholders', () => {
  const out = formatLink('custom', { title: 'Hello', url: 'https://www.example.com/x' }, '- {title} | {domain} | {url}');
  assert.equal(out.text, '- Hello | example.com | https://www.example.com/x');
});

test('empty titles fall back to the domain', () => {
  assert.equal(tidyTitle('   ', 'https://www.example.com/x'), 'example.com');
  assert.equal(tidyTitle('  Two\n  lines ', 'https://a.b'), 'Two lines');
});
