import { cleanUrl, formatLink, FORMATS, DEFAULT_SETTINGS } from './lib/clean.js';

const $ = (id) => document.getElementById(id);
const TOGGLES = ['unwrapRedirects', 'shortenAmazon', 'stripTextFragment'];
let settings = { ...DEFAULT_SETTINGS };
let saveTimer;
let typingTimer;

// storage.sync allows ~120 writes a minute, so text fields save after a short pause.
function saveSoon(patch) {
  settings = { ...settings, ...patch };
  renderPreview();
  renderTry();
  clearTimeout(typingTimer);
  typingTimer = setTimeout(() => save({ customTemplate: settings.customTemplate, extraParams: settings.extraParams }), 400);
}

function flashSaved() {
  const el = $('saved');
  el.textContent = 'Saved';
  el.classList.add('show');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => el.classList.remove('show'), 1200);
}

async function save(patch) {
  settings = { ...settings, ...patch };
  await chrome.storage.sync.set(patch);
  renderPreview();
  renderTry();
  flashSaved();
}

function renderPreview() {
  const sample = { title: 'How to write clean links', url: 'https://example.com/blog/clean-links' };
  $('preview').textContent = formatLink('custom', sample, settings.customTemplate).text;
}

function renderTry() {
  const value = $('tryInput').value.trim();
  if (!value) {
    $('tryOutput').textContent = 'The cleaned link appears here.';
    return;
  }
  const r = cleanUrl(value, settings);
  const note = r.removed.length || r.unwrapped
    ? `\n\nRemoved: ${[r.unwrapped ? 'redirect' : '', ...r.removed].filter(Boolean).join(', ')}`
    : '\n\nAlready clean.';
  $('tryOutput').textContent = r.url + note;
}

async function init() {
  settings = { ...DEFAULT_SETTINGS, ...(await chrome.storage.sync.get(DEFAULT_SETTINGS)) };

  const grid = $('formats');
  for (const f of FORMATS) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'defaultFormat';
    input.value = f.id;
    input.checked = settings.defaultFormat === f.id;
    input.addEventListener('change', () => save({ defaultFormat: f.id }));
    const text = document.createElement('span');
    text.textContent = f.label;
    const hint = document.createElement('small');
    hint.textContent = f.hint;
    text.append(hint);
    label.append(input, text);
    grid.append(label);
  }

  $('customTemplate').value = settings.customTemplate;
  $('customTemplate').addEventListener('input', (e) => saveSoon({ customTemplate: e.target.value }));

  for (const id of TOGGLES) {
    $(id).checked = Boolean(settings[id]);
    $(id).addEventListener('change', (e) => save({ [id]: e.target.checked }));
  }
  $('extraParams').value = settings.extraParams;
  $('extraParams').addEventListener('input', (e) => saveSoon({ extraParams: e.target.value }));

  $('tryInput').addEventListener('input', renderTry);
  $('tryInput').value = 'https://www.example.com/article?id=7&utm_source=newsletter&utm_medium=email&fbclid=IwAR0abc';

  const { stats } = await chrome.storage.local.get('stats');
  if (stats?.copies) {
    $('stats').textContent = `So far: ${stats.copies.toLocaleString()} links copied, ${stats.trackers.toLocaleString()} trackers removed. These counts stay on this computer.`;
  }

  renderPreview();
  renderTry();
}

init();
