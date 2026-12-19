// End-to-end check: loads the real extension in Chromium and copies through the popup.
// Run: npm run e2e (needs Playwright's Chromium).
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const EXT = path.resolve(__dirname, '..', 'extension');
const DIRTY = 'https://news.example.com/story?id=9&utm_source=newsletter&fbclid=abc';

async function readClipboard(page) {
  return page.evaluate(async () => {
    const out = {};
    for (const item of await navigator.clipboard.read()) {
      for (const type of item.types) out[type] = await (await item.getType(type)).text();
    }
    return out;
  });
}

(async () => {
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync('/tmp/tidy-e2e-'), {
    channel: 'chromium',
    headless: true,
    args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`],
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  let [sw] = ctx.serviceWorkers();
  if (!sw) sw = await ctx.waitForEvent('serviceworker');
  const id = sw.url().split('/')[2];
  const errors = [];

  // Popup: Chrome opens it on the active tab; here the tab is faked so the page can load in a normal tab.
  const popup = await ctx.newPage();
  popup.on('pageerror', (e) => errors.push(e.message));
  await popup.addInitScript((url) => {
    chrome.tabs.query = async () => [{ id: 1, url, title: 'A [great] story' }];
    window.close = () => {};
  }, DIRTY);
  await popup.goto(`chrome-extension://${id}/popup.html`);
  await popup.waitForSelector('.formats button');

  assert.equal(await popup.textContent('#url'), 'https://news.example.com/story?id=9');
  assert.match(await popup.textContent('#status'), /2 removed/);

  await popup.click('[data-format="markdown"]');
  await popup.waitForSelector('.copied');
  assert.equal((await readClipboard(popup))['text/plain'], '[A \\[great\\] story](https://news.example.com/story?id=9)');

  await popup.keyboard.press('3'); // rich link
  await popup.waitForTimeout(200);
  const rich = await readClipboard(popup);
  assert.equal(rich['text/html'].includes('<a href="https://news.example.com/story?id=9">A [great] story</a>'), true);

  await popup.check('#use-original');
  await popup.keyboard.press('1');
  await popup.waitForTimeout(200);
  assert.equal((await readClipboard(popup))['text/plain'], DIRTY);

  const { stats } = await sw.evaluate(() => chrome.storage.local.get('stats'));
  assert.deepEqual(stats, { copies: 3, trackers: 4 });

  // Options: default format and extra params persist to storage.sync.
  const opt = await ctx.newPage();
  opt.on('pageerror', (e) => errors.push(e.message));
  await opt.goto(`chrome-extension://${id}/options.html`);
  await opt.check('input[value="url"]');
  await opt.fill('#extraParams', 'id');
  await opt.waitForTimeout(700);
  const saved = await sw.evaluate(() => chrome.storage.sync.get(null));
  assert.equal(saved.defaultFormat, 'url');
  assert.equal(saved.extraParams, 'id');
  assert.match(await opt.textContent('#tryOutput'), /^https:\/\/www\.example\.com\/article\n/);

  // Background: the offscreen clipboard path used by the shortcut and the right-click menu.
  const ok = await sw.evaluate(async () => {
    await chrome.offscreen.createDocument({ url: 'offscreen.html', reasons: ['CLIPBOARD'], justification: 'e2e' });
    return chrome.runtime.sendMessage({ target: 'offscreen', type: 'copy', text: 'plain', html: '<b>rich</b>' });
  });
  assert.equal(ok, true);
  assert.equal((await readClipboard(opt))['text/plain'], 'plain');

  assert.deepEqual(errors, []);
  await ctx.close();
  console.log('e2e: all checks passed');
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
