import { cleanUrl, formatLink, FORMATS, DEFAULT_SETTINGS } from './lib/clean.js';

const $ = (id) => document.getElementById(id);
const state = { original: '', cleaned: null, settings: DEFAULT_SETTINGS };

function currentUrl() {
  return $('use-original').checked ? state.original : state.cleaned.url;
}

function renderStatus() {
  const { removed, unwrapped } = state.cleaned;
  const status = $('status');
  status.className = 'status';
  status.textContent = '';
  if (!/^https?:/i.test(state.original)) {
    status.className = 'status warn';
    status.textContent = 'This page has no web link to clean, it will be copied as is.';
    return;
  }
  if (!removed.length && !unwrapped) {
    status.textContent = 'Already clean, nothing to remove.';
    return;
  }
  const chip = document.createElement('span');
  chip.className = 'chip';
  const n = removed.length;
  chip.textContent = n ? `${n} removed` : 'Unwrapped';
  status.append(chip);
  const parts = [];
  if (unwrapped) parts.push('redirect unwrapped');
  if (n) parts.push(removed.join(', '));
  status.append(parts.join(' · '));
  status.title = parts.join(' · ');
  $('original-wrap').hidden = false;
}

function renderUrl() {
  $('url').textContent = currentUrl();
}

function renderFormats() {
  const list = $('formats');
  list.textContent = '';
  FORMATS.forEach((f, i) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.format = f.id;

    const num = document.createElement('span');
    num.className = 'num';
    num.textContent = String(i + 1);

    const text = document.createElement('span');
    text.className = 'text';
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = f.label;
    const hint = document.createElement('span');
    hint.className = 'hint';
    hint.textContent = f.id === 'custom' ? state.settings.customTemplate.replace(/\n/g, ' ⏎ ') : f.hint;
    text.append(label, hint);

    const tag = document.createElement('span');
    tag.className = 'tag';
    const tagText = document.createElement('span');
    tagText.textContent = f.id === state.settings.defaultFormat ? 'Default' : '';
    tag.append(tagText);

    btn.append(num, text, tag);
    btn.addEventListener('click', () => copy(f.id, btn));
    li.append(btn);
    list.append(li);
  });
}

async function copy(format, btn) {
  const payload = formatLink(format, { title: $('title').value, url: currentUrl() }, state.settings.customTemplate);
  try {
    if (payload.html && window.ClipboardItem) {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/plain': new Blob([payload.text], { type: 'text/plain' }),
          'text/html': new Blob([payload.html], { type: 'text/html' }),
        }),
      ]);
    } else {
      await navigator.clipboard.writeText(payload.text);
    }
  } catch (err) {
    $('status').className = 'status warn';
    $('status').textContent = `Could not copy: ${err.message}`;
    return;
  }
  document.querySelectorAll('.formats button.copied').forEach((b) => b.classList.remove('copied'));
  btn.classList.add('copied');
  await bumpStats($('use-original').checked ? 0 : state.cleaned.removed.length);
  setTimeout(() => window.close(), 650);
}

async function bumpStats(removed) {
  const { stats = { copies: 0, trackers: 0 } } = await chrome.storage.local.get('stats');
  stats.copies += 1;
  stats.trackers += removed;
  await chrome.storage.local.set({ stats });
  renderStats(stats);
}

function renderStats(stats) {
  const t = stats?.trackers || 0;
  $('stats').textContent = t ? `${t.toLocaleString()} tracker${t === 1 ? '' : 's'} removed so far` : 'Clean links, no tracking';
}

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  state.settings = { ...DEFAULT_SETTINGS, ...stored };
  state.original = tab?.url || '';
  state.cleaned = cleanUrl(state.original, state.settings);
  $('title').value = tab?.title || '';

  renderUrl();
  renderStatus();
  renderFormats();
  const { stats } = await chrome.storage.local.get('stats');
  renderStats(stats);

  $('use-original').addEventListener('change', renderUrl);
  $('open-options').addEventListener('click', () => chrome.runtime.openOptionsPage());

  document.addEventListener('keydown', (e) => {
    if (document.activeElement === $('title')) {
      if (e.key === 'Enter') {
        e.preventDefault();
        const btn = document.querySelector(`[data-format="${state.settings.defaultFormat}"]`);
        if (btn) copy(state.settings.defaultFormat, btn);
      }
      return;
    }
    const n = Number(e.key);
    if (n >= 1 && n <= FORMATS.length) {
      const btn = document.querySelectorAll('.formats button')[n - 1];
      copy(FORMATS[n - 1].id, btn);
    }
  });
}

init();
