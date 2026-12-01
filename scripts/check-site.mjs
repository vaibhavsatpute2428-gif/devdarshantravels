// Checks the built site in dist/ before it goes live. Run by "npm run build".
// A failure here stops the publish, so the live site keeps its last good version.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

const DIST = path.resolve('dist');
const errors = [];
const warnings = [];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });
}

if (!fs.existsSync(DIST)) {
  console.error('check-site: dist/ not found. Run "npm run build" first.');
  process.exit(1);
}

const files = walk(DIST);
const built = new Set(files.map((f) => '/' + path.relative(DIST, f).split(path.sep).join('/')));
const pages = files.filter((f) => f.endsWith('.html') && !f.includes(`${path.sep}admin${path.sep}`));

/** Does a site address like "/fares/" or "/favicon.svg" exist in dist? */
function exists(href) {
  const clean = decodeURI(href.split('#')[0].split('?')[0]);
  if (clean === '') return true;
  if (built.has(clean)) return true;
  if (built.has(clean.replace(/\/?$/, '/index.html'))) return true;
  return false;
}

const attr = (tag, name) => (tag.match(new RegExp(`${name}="([^"]*)"`)) || [])[1];
const titles = new Map();

for (const file of pages) {
  const page = '/' + path.relative(DIST, file).split(path.sep).join('/');
  const html = fs.readFileSync(file, 'utf8');
  const is404 = page === '/404.html';
  const fail = (msg) => errors.push(`${page}: ${msg}`);

  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1]?.trim();
  if (!title) fail('has no <title>');
  else if (titles.has(title)) fail(`has the same title as ${titles.get(title)}: "${title}"`);
  else titles.set(title, page);
  if (title && title.length > 70) warnings.push(`${page}: title is ${title.length} characters; search results cut it at about 60–70`);

  const description = attr((html.match(/<meta name="description"[^>]*>/) || [''])[0], 'content');
  if (!description || !description.trim()) fail('has no meta description');

  const canonical = attr((html.match(/<link rel="canonical"[^>]*>/) || [''])[0], 'href');
  if (!canonical && !is404) fail('has no canonical link');

  const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"[^>]*>/g)];
  if (!is404) {
    if (alternates.length === 0) fail('has no hreflang links');
    if (canonical && !alternates.some((m) => m[2] === canonical)) fail('its hreflang links do not include the page itself');
  }
  for (const [, lang, href] of alternates) {
    if (!exists(new URL(href).pathname)) fail(`hreflang ${lang} points to a page that was not built: ${href}`);
  }

  for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    if (href.startsWith('/') && !href.startsWith('//') && !exists(href)) fail(`links to a page that does not exist: ${href}`);
  }

  const text = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  if (/\bNaN\b/.test(text)) fail('shows "NaN" (a fare could not be worked out)');
  if (/\bundefined\b/.test(text)) fail('shows "undefined" (a value is missing)');
  if (/\[object Object\]/.test(text)) fail('shows "[object Object]" (a value is in the wrong shape)');
  if (/₹\s?0(?![\d,.])/.test(text)) fail('shows a ₹0 amount');
}

// Translations: a missing one is not an error (English is shown), but say so.
const routesDir = path.resolve('src/content/routes');
if (fs.existsSync(routesDir)) {
  for (const f of fs.readdirSync(routesDir).filter((n) => n.endsWith('.yaml'))) {
    const data = parse(fs.readFileSync(path.join(routesDir, f), 'utf8')) ?? {};
    for (const lang of ['hi', 'mr']) {
      for (const field of ['name', 'intro']) {
        if (!String(data[lang]?.[field] ?? '').trim()) warnings.push(`routes/${f}: no ${lang} translation for "${field}"; the page shows English there`);
      }
    }
    if (data.en?.confirm === true) warnings.push(`routes/${f}: distance still marked "owner to confirm"`);
  }
}

for (const w of warnings) console.warn('  note  ' + w);
if (errors.length) {
  for (const e of errors) console.error('  ERROR ' + e);
  console.error(`\ncheck-site: ${errors.length} problem(s) found in ${pages.length} pages. Nothing was published.`);
  process.exit(1);
}
console.log(`check-site: ${pages.length} pages checked, no problems${warnings.length ? `, ${warnings.length} note(s)` : ''}.`);
