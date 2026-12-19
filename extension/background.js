import { cleanUrl, formatLink, DEFAULT_SETTINGS, FORMATS } from './lib/clean.js';

const MENU_PAGE = 'tidy-page-';
const MENU_LINK = 'tidy-link-';
const MENU_FORMATS = ['url', 'markdown', 'rich', 'titleurl'];

async function getSettings() {
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS, ...stored };
}

async function addToStats(removedCount) {
  const { stats = { copies: 0, trackers: 0 } } = await chrome.storage.local.get('stats');
  stats.copies += 1;
  stats.trackers += removedCount;
  await chrome.storage.local.set({ stats });
}

// Service workers have no DOM, so clipboard writes go through a hidden offscreen page.
async function ensureOffscreen() {
  const contexts = await chrome.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'] });
  if (contexts.length) return;
  await chrome.offscreen.createDocument({
    url: 'offscreen.html',
    reasons: ['CLIPBOARD'],
    justification: 'Write the cleaned link to the clipboard after a keyboard shortcut or menu click.',
  });
}

async function writeClipboard(payload) {
  // Firefox: the background is an event page with a DOM, so it can write directly.
  if (!chrome.offscreen) return writeClipboardDirect(payload);
  await ensureOffscreen();
  const ok = await chrome.runtime.sendMessage({ target: 'offscreen', type: 'copy', ...payload });
  return ok === true;
}

async function writeClipboardDirect({ text, html }) {
  try {
    if (html && globalThis.ClipboardItem) {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/plain': new Blob([text], { type: 'text/plain' }),
          'text/html': new Blob([html], { type: 'text/html' }),
        }),
      ]);
    } else {
      await navigator.clipboard.writeText(text);
    }
    return true;
  } catch {
    return false;
  }
}

async function flashBadge(tabId, ok) {
  const opts = tabId ? { tabId } : {};
  await chrome.action.setBadgeBackgroundColor({ ...opts, color: ok ? '#0f9d76' : '#d14343' });
  await chrome.action.setBadgeText({ ...opts, text: ok ? '✓' : '!' });
  setTimeout(() => chrome.action.setBadgeText({ ...opts, text: '' }), 1600);
}

async function copyLink({ url, title, format, tabId }) {
  const settings = await getSettings();
  const cleaned = cleanUrl(url, settings);
  const payload = formatLink(format || settings.defaultFormat, { title, url: cleaned.url }, settings.customTemplate);
  const ok = await writeClipboard(payload);
  if (ok) await addToStats(cleaned.removed.length);
  await flashBadge(tabId, ok);
}

function buildMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: 'tidy-root-page', title: 'Tidy Link: copy this page', contexts: ['page'] });
    chrome.contextMenus.create({ id: 'tidy-root-link', title: 'Tidy Link: copy this link', contexts: ['link'] });
    for (const id of MENU_FORMATS) {
      const label = FORMATS.find((f) => f.id === id).label;
      chrome.contextMenus.create({ id: MENU_PAGE + id, parentId: 'tidy-root-page', title: `as ${label}`, contexts: ['page'] });
      chrome.contextMenus.create({ id: MENU_LINK + id, parentId: 'tidy-root-link', title: `as ${label}`, contexts: ['link'] });
    }
  });
}

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  buildMenus();
  if (reason === 'install') {
    await chrome.storage.sync.set({ ...DEFAULT_SETTINGS, ...(await chrome.storage.sync.get(null)) });
  }
});
chrome.runtime.onStartup.addListener(buildMenus);

// Chrome's menu event has no link text, so read it from the page. The menu click grants
// activeTab for this one tab, so no host permission is needed. Falls back to the selection.
async function linkText(tab, info) {
  if (info.selectionText) return info.selectionText;
  if (!tab?.id) return '';
  try {
    const [res] = await chrome.scripting.executeScript({
      target: { tabId: tab.id, frameIds: [info.frameId ?? 0] },
      args: [info.linkUrl],
      func: (href) => {
        const a = [...document.querySelectorAll('a[href]')].find((el) => el.href === href);
        if (!a) return '';
        return (a.innerText || a.getAttribute('aria-label') || a.title || a.querySelector('img[alt]')?.alt || '').trim();
      },
    });
    return res?.result || '';
  } catch {
    return '';
  }
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const id = String(info.menuItemId);
  if (id.startsWith(MENU_LINK)) {
    linkText(tab, info).then((title) =>
      copyLink({ url: info.linkUrl, title, format: id.slice(MENU_LINK.length), tabId: tab?.id }),
    );
  } else if (id.startsWith(MENU_PAGE)) {
    copyLink({
      url: info.pageUrl || tab?.url,
      title: tab?.title || '',
      format: id.slice(MENU_PAGE.length),
      tabId: tab?.id,
    });
  }
});

chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command !== 'copy-default') return;
  const active = tab || (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
  if (!active?.url) return flashBadge(active?.id, false);
  copyLink({ url: active.url, title: active.title, tabId: active.id });
});
