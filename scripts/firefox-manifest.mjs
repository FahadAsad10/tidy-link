// Turns the Chrome manifest into a Firefox one. Usage: node scripts/firefox-manifest.mjs <out-file>
import fs from 'node:fs';

const m = JSON.parse(fs.readFileSync('extension/manifest.json', 'utf8'));

// Firefox runs MV3 backgrounds as event pages (with a DOM), not service workers.
m.background = { scripts: ['background.js'], type: 'module' };
// No offscreen API in Firefox, and none needed: the background page can use the clipboard.
m.permissions = m.permissions.filter((p) => p !== 'offscreen');
m.options_ui = { page: m.options_page, open_in_tab: true };
delete m.options_page;
delete m.minimum_chrome_version;
m.browser_specific_settings = {
  gecko: {
    id: 'tidy-link@fahadasad10.github.io',
    strict_min_version: '142.0',
    data_collection_permissions: { required: ['none'] },
  },
};

fs.writeFileSync(process.argv[2], JSON.stringify(m, null, 2) + '\n');
