// Fails if the manifest is invalid for the Web Store or points at a missing file.
import fs from 'node:fs';
import path from 'node:path';

const dir = path.resolve('extension');
const m = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const problems = [];

if (m.manifest_version !== 3) problems.push('manifest_version must be 3');
if (!/^\d+(\.\d+){0,3}$/.test(m.version)) problems.push(`bad version ${m.version}`);
if (m.version !== pkg.version) problems.push(`manifest version ${m.version} != package.json ${pkg.version}`);
if (m.name.length > 75) problems.push('name is over 75 characters');
if (m.description.length > 132) problems.push(`description is ${m.description.length} characters (max 132)`);

const files = [
  ...Object.values(m.icons),
  ...Object.values(m.action.default_icon),
  m.action.default_popup,
  m.background.service_worker,
  m.options_page,
  'offscreen.html',
];
for (const f of files) if (!fs.existsSync(path.join(dir, f))) problems.push(`missing file: ${f}`);

// Remote code is not allowed in MV3: no http(s) script sources in extension pages.
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(dir, f), 'utf8');
  if (/<script[^>]+src=["']https?:/i.test(html)) problems.push(`${f} loads a remote script`);
}
const hosts = m.host_permissions || [];
if (hosts.length) problems.push(`unexpected host_permissions: ${hosts.join(', ')}`);

if (problems.length) {
  console.error('Manifest check failed:\n- ' + problems.join('\n- '));
  process.exit(1);
}
console.log(`Manifest OK: ${m.name} ${m.version}, permissions: ${m.permissions.join(', ')}`);
