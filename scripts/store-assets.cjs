// Renders the Chrome Web Store screenshots and promo tiles into store/.
// Needs Playwright with Chromium (npx playwright install chromium). Run: node scripts/store-assets.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const EXT = path.join(ROOT, 'extension');
const OUT = path.join(ROOT, 'store');
const SHOTS = path.join(OUT, 'screenshots');
const ICON = 'data:image/png;base64,' + fs.readFileSync(path.join(EXT, 'icons/icon512.png')).toString('base64');

const DIRTY = 'https://news.example.com/2026/12/remote-teams-fewer-meetings?utm_source=newsletter&utm_medium=email&utm_campaign=weekly_digest&fbclid=IwAR2xYzQ8kLm3';
const TITLE = 'Remote teams ship faster with fewer meetings, study finds';

const b64 = (buf) => 'data:image/png;base64,' + buf.toString('base64');

async function popupShot(ctx, id, { dark = false, copied = null, original = DIRTY, title = TITLE } = {}) {
  const page = await ctx.newPage();
  await page.emulateMedia({ colorScheme: dark ? 'dark' : 'light' });
  await page.addInitScript(([url, t]) => {
    const fake = [{ id: 1, url, title: t, active: true }];
    chrome.tabs.query = async () => fake;
    window.close = () => {};
  }, [original, title]);
  await page.setViewportSize({ width: 360, height: 900 });
  await page.goto(`chrome-extension://${id}/popup.html`);
  await page.waitForSelector('.formats button');
  if (copied) await page.evaluate((f) => document.querySelector(`[data-format="${f}"]`).classList.add('copied'), copied);
  const box = await page.evaluate(() => {
    const r = document.body.getBoundingClientRect();
    return { x: 0, y: 0, width: 360, height: Math.ceil(r.height) };
  });
  const png = await page.screenshot({ clip: box });
  await page.close();
  return { png, h: box.height };
}

const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; }
  body { width: 1280px; height: 800px; overflow: hidden; font-family: "Public Sans", Arial, sans-serif;
    background: #15120f; color: #f2eadd; }
  .copy { position: absolute; left: 80px; top: 120px; width: 560px; }
  .brand { display: flex; align-items: center; gap: 12px; font-weight: 700; font-size: 20px; color: #e3b34c; margin-bottom: 28px; }
  .brand img { width: 40px; height: 40px; }
  h1 { font-family: "Newsreader", Georgia, serif; font-size: 54px; line-height: 1.08; letter-spacing: -0.5px; font-weight: 600; }
  h1 em { font-style: italic; color: #ec6a3c; }
  p.lead { font-size: 21px; line-height: 1.5; color: #b3a692; margin-top: 22px; }
  .popup { position: absolute; right: 90px; top: 60px; border-radius: 4px; overflow: hidden;
    box-shadow: 0 30px 80px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.08); }
  .popup img { display: block; width: 400px; }
  .url { font: 15px/1.5 ui-monospace, Menlo, Consolas, monospace; padding: 14px 16px; border-radius: 4px; word-break: break-all; }
  .bad { background: rgba(224,122,106,.12); border: 1px solid rgba(224,122,106,.35); color: #efc9bf; }
  .bad b { color: #e07a6a; font-weight: 600; }
  .good { background: rgba(236,106,60,.12); border: 1px solid rgba(236,106,60,.4); color: #f6d9c9; }
  .tag { font-size: 13px; text-transform: uppercase; letter-spacing: 1px; color: #857a69; margin: 22px 0 8px; font-weight: 700; }
`;

function page(html, css = '') {
  return `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,500..700;1,6..72,500&family=Public+Sans:wght@400;600;700&display=swap"><style>${BASE_CSS}${css}</style></head><body>${html}</body></html>`;
}

function highlight(url) {
  return url.replace(/([?&])((?:utm_[a-z]+|fbclid)=[^&]*)/g, '$1<b>$2</b>');
}

async function render(browser, html, file, size = { width: 1280, height: 800 }) {
  const p = await browser.newPage({ viewport: size, deviceScaleFactor: 1 });
  await p.setContent(html, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: file, type: 'png' });
  await p.close();
  console.log('wrote', path.relative(ROOT, file));
}

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync('/tmp/tidy-'), {
    channel: 'chromium', headless: true, deviceScaleFactor: 2,
    args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`],
  });
  let [sw] = ctx.serviceWorkers();
  if (!sw) sw = await ctx.waitForEvent('serviceworker');
  const id = sw.url().split('/')[2];
  await sw.evaluate(() => chrome.storage.local.set({ stats: { copies: 214, trackers: 587 } }));

  const light = await popupShot(ctx, id, { copied: 'markdown' });
  const dark = await popupShot(ctx, id, { dark: true });

  // Options page screenshot (full width, cropped).
  const opt = await ctx.newPage();
  await opt.setViewportSize({ width: 760, height: 900 });
  await opt.goto(`chrome-extension://${id}/options.html`);
  await opt.waitForTimeout(400);
  const optPng = await opt.screenshot();
  await opt.close();
  await ctx.close();

  const browser = await chromium.launch();
  const cleaned = 'https://news.example.com/2026/12/remote-teams-fewer-meetings';

  // 1. Hero: before and after.
  await render(browser, page(`
    <div class="copy">
      <div class="brand"><img src="${ICON}">Tidy Link</div>
      <h1>Share links <em>without</em> the tracking junk</h1>
      <div class="tag">Before</div>
      <div class="url bad">${highlight(DIRTY)}</div>
      <div class="tag">After, one click</div>
      <div class="url good">${cleaned}</div>
    </div>
    <div class="popup"><img src="${b64(light.png)}"></div>`), path.join(SHOTS, '1-clean-and-copy.png'));

  // 2. Formats.
  await render(browser, page(`
    <div class="copy">
      <div class="brand"><img src="${ICON}">Tidy Link</div>
      <h1>Copy it the way you'll <em>paste</em> it</h1>
      <p class="lead">Markdown for READMEs and notes. A rich titled link for docs, email and chat. HTML for your site. Or your own template with {title}, {url}, {domain} and {date}.</p>
      <div class="tag">Markdown</div>
      <div class="url good">[${TITLE}](${cleaned})</div>
    </div>
    <div class="popup"><img src="${b64(dark.png)}"></div>`), path.join(SHOTS, '2-formats.png'));

  // 3. Right-click menu and shortcut (drawn as an illustration).
  await render(browser, page(`
    <div class="copy">
      <div class="brand"><img src="${ICON}">Tidy Link</div>
      <h1>Right-click any link, or press <em>Alt+Shift+C</em></h1>
      <p class="lead">Clean and copy a link you see on a page without opening it. The shortcut copies the current page in your favourite format, no popup needed.</p>
    </div>
    <div class="article">
      <div class="bar"><span></span><span></span><span></span><div class="addr">news.example.com/2026/12/remote-teams-fewer-meetings</div></div>
      <div class="body">
        <h2>Remote teams ship faster with fewer meetings</h2>
        <p>Teams that moved status updates to writing got back <u>almost a day a week</u>, the authors say. Read the <a>full report from the research group</a> for the method and data.</p>
        <p class="dim">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
        <div class="menu">
          <div>Open link in new tab</div><div>Open link in new window</div><div>Copy link address</div><hr>
          <div class="on"><img src="${ICON}">Tidy Link: copy this link <span>▸</span></div><hr><div>Inspect</div>
          <div class="sub"><div>as Clean URL</div><div class="on">as Markdown</div><div>as Rich link</div><div>as Title + URL</div></div>
        </div>
      </div>
    </div>`, `
    .copy { width: 470px; top: 150px; }
    .article { position: absolute; right: 60px; top: 90px; width: 640px; height: 620px; background: #fbfbfa; color: #222; border-radius: 4px; overflow: visible; box-shadow: 0 30px 80px rgba(0,0,0,.5); }
    .bar { height: 44px; background: #e9ecee; border-radius: 4px 12px 0 0; display: flex; align-items: center; gap: 7px; padding: 0 14px; }
    .bar span { width: 12px; height: 12px; border-radius: 50%; background: #c9ced2; }
    .addr { margin-left: 12px; flex: 1; background: #fff; border-radius: 99px; padding: 6px 14px; font-size: 13px; color: #555; }
    .body { padding: 34px 40px; position: relative; }
    .body h2 { font: 700 30px/1.2 Georgia, serif; margin-bottom: 18px; }
    .body p { font: 18px/1.65 Georgia, serif; margin-bottom: 16px; }
    .body a { color: #1a5fd0; text-decoration: underline; background: #dbe8ff; }
    .dim { color: #999; }
    .menu { position: absolute; left: 250px; top: 205px; width: 270px; background: #fff; border-radius: 8px; padding: 6px 0; font-size: 14px; color: #222; box-shadow: 0 10px 30px rgba(0,0,0,.25), 0 0 0 1px rgba(0,0,0,.08); }
    .menu > div { padding: 7px 16px; display: flex; align-items: center; gap: 8px; }
    .menu img { width: 16px; height: 16px; }
    .menu span { margin-left: auto; color: #777; }
    .menu hr { border: 0; border-top: 1px solid #e5e5e5; margin: 5px 0; }
    .menu .on { background: #fbe6db; }
    .sub { position: absolute; left: 262px; top: 118px; width: 180px; background: #fff; border-radius: 8px; padding: 6px 0; box-shadow: 0 10px 30px rgba(0,0,0,.25), 0 0 0 1px rgba(0,0,0,.08); display: block !important; }
    .sub div { padding: 7px 16px; }
  `), path.join(SHOTS, '3-right-click-and-shortcut.png'));

  // 4. Settings.
  await render(browser, page(`
    <div class="copy">
      <div class="brand"><img src="${ICON}">Tidy Link</div>
      <h1>Your rules, <em>your format</em></h1>
      <p class="lead">Pick a default format, write your own template, add parameters to strip and test any link live. Unwraps Google, Facebook and LinkedIn redirects and shortens Amazon product links.</p>
    </div>
    <div class="shot"><img src="${b64(optPng)}"></div>`, `
    .copy { width: 480px; top: 170px; }
    .shot { position: absolute; right: 70px; top: 50px; width: 600px; height: 700px; border-radius: 4px; overflow: hidden; box-shadow: 0 30px 80px rgba(0,0,0,.55); }
    .shot img { width: 600px; display: block; }
  `), path.join(SHOTS, '4-settings.png'));

  // 5. Privacy.
  await render(browser, page(`
    <div class="center">
      <img src="${ICON}" class="big">
      <h1>Private by design</h1>
      <div class="grid">
        <div><b>No network requests</b><span>Every link is cleaned on your computer.</span></div>
        <div><b>No analytics</b><span>Nothing is collected, sold or shared.</span></div>
        <div><b>Minimal permissions</b><span>Reads the current tab only when you ask it to.</span></div>
        <div><b>Open source</b><span>Every line of code is public on GitHub.</span></div>
      </div>
    </div>`, `
    .center { text-align: center; padding-top: 110px; }
    .big { width: 120px; height: 120px; }
    .center h1 { margin: 22px 0 46px; font-size: 54px; }
    .grid { display: grid; grid-template-columns: repeat(4, 250px); gap: 22px; justify-content: center; }
    .grid div { background: #1d1915; border: 1px solid #3a3229; border-radius: 4px; padding: 26px 20px; text-align: left; }
    .grid b { display: block; font-size: 20px; color: #ec6a3c; margin-bottom: 8px; }
    .grid span { font-size: 16px; line-height: 1.5; color: #b3a692; }
  `), path.join(SHOTS, '5-privacy.png'));

  // Small promo tile 440x280 and marquee 1400x560.
  await render(browser, page(`
    <div class="tile"><img src="${ICON}"><div><b>Tidy Link</b><span>Cleans links<br>before you paste them.</span></div></div>`, `
    body { width: 440px; height: 280px; }
    .tile { display: flex; align-items: center; gap: 22px; height: 100%; padding: 0 34px; }
    .tile img { width: 120px; height: 120px; }
    .tile b { display: block; font-family: "Newsreader", Georgia, serif; font-size: 36px; font-weight: 600; letter-spacing: -.5px; }
    .tile span { display: block; font-size: 21px; color: #e3b34c; margin-top: 6px; line-height: 1.3; }
  `), path.join(OUT, 'promo-small-440x280.png'), { width: 440, height: 280 });

  await render(browser, page(`
    <div class="m"><img src="${ICON}"><div><b>Tidy Link</b><span>Strip tracking junk from links and copy them<br>as Markdown, rich links, HTML or your own format.</span></div></div>`, `
    body { width: 1400px; height: 560px; }
    .m { display: flex; align-items: center; gap: 48px; height: 100%; padding: 0 120px; }
    .m img { width: 220px; height: 220px; }
    .m b { display: block; font-family: "Newsreader", Georgia, serif; font-size: 78px; font-weight: 600; letter-spacing: -1.5px; }
    .m span { display: block; font-size: 28px; color: #b3a692; margin-top: 14px; line-height: 1.4; }
  `), path.join(OUT, 'promo-marquee-1400x560.png'), { width: 1400, height: 560 });

  // Store icon copy.
  fs.copyFileSync(path.join(EXT, 'icons/icon128.png'), path.join(OUT, 'store-icon-128.png'));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
