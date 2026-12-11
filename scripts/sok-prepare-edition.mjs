// Makes a built Astro edition servable under tomabel.ee's site-wide CSP and under
// a sub-path. Called by scripts/sync-sok-edition.sh on a staging copy; not run at
// build time.
//
//   node scripts/sok-prepare-edition.mjs <dir> <url-prefix>
//   e.g. <url-prefix> = /disclosures/why-vlms-break-client-side-anti-fraud/
//
// 1. Cloudflare sends `script-src 'self'` for every path (see CLAUDE.md, Build &
//    Deploy), which blocks inline <script>. Every inline executable script in
//    index.html is moved to _astro/inline.<hash>.js and referenced by src.
//    Identical scripts (the glossary bootstrap is repeated per section) share one
//    file. JSON-LD and other non-JS <script> types are data, not code, and stay.
// 2. Two root-relative runtime paths are hard-coded in scripts/embed-runtime.js
//    ('/data/', '/vendor/d3.min.js'); they are moved under the prefix.
// 3. Fails if anything root-relative to the edition's own directories survives,
//    if executable inline script remains, or if the page is noindex.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [dir, prefix] = process.argv.slice(2);
if (!dir || !prefix || !prefix.startsWith('/') || !prefix.endsWith('/')) {
  console.error('usage: sok-prepare-edition.mjs <dir> </url/prefix/>');
  process.exit(2);
}

const problems = [];
const warnings = [];
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

// Top-level names the edition owns. A reference to /<name>/ that is not under
// the prefix would resolve against tomabel.ee's own root and 404 (or worse,
// hit an unrelated file).
const own = readdirSync(dir)
  .filter((n) => statSync(join(dir, n)).isDirectory())
  .map((n) => `/${n}/`);

// --- 2. hard-coded runtime paths ------------------------------------------
for (const f of walk(dir).filter((p) => p.endsWith('.js'))) {
  let js = readFileSync(f, 'utf-8');
  const before = js;
  for (const lit of ["'/data/'", "'/vendor/d3.min.js'"]) {
    js = js.split(lit).join(`'${prefix}${lit.slice(2)}`);
  }
  if (js !== before) {
    writeFileSync(f, js);
    console.log(`prepare: rewrote hard-coded root paths in ${f.slice(dir.length + 1)}`);
  }
}

// --- 1. inline scripts -> external files ----------------------------------
const indexPath = join(dir, 'index.html');
let html = readFileSync(indexPath, 'utf-8');
const jsTypes = /^(|module|text\/javascript|application\/javascript)$/i;
const written = new Map();
let moved = 0;
html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/g, (tag, attrs, body) => {
  if (/\bsrc\s*=/.test(attrs)) return tag;
  const type = /\btype\s*=\s*["']?([^"'\s>]*)/i.exec(attrs)?.[1] ?? '';
  if (!jsTypes.test(type)) return tag;
  if (!body.trim()) return tag;
  const hash = createHash('sha256').update(body).digest('hex').slice(0, 10);
  const name = `inline.${hash}.js`;
  if (!written.has(name)) {
    writeFileSync(join(dir, '_astro', name), body);
    written.set(name, true);
  }
  moved += 1;
  return `<script${attrs} src="${prefix}_astro/${name}"></script>`;
});
writeFileSync(indexPath, html);
console.log(`prepare: moved ${moved} inline scripts into ${written.size} files under _astro/`);

// --- 3. verification -------------------------------------------------------
const leftover = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].filter((m) => {
  if (/\bsrc\s*=/.test(m[1])) return false;
  const type = /\btype\s*=\s*["']?([^"'\s>]*)/i.exec(m[1])?.[1] ?? '';
  return jsTypes.test(type) && m[2].trim();
});
if (leftover.length) problems.push(`${leftover.length} inline executable scripts remain`);
if (/\son[a-z]+\s*=\s*["']/i.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) {
  problems.push('inline event-handler attributes present (blocked by script-src)');
}
if (/<meta[^>]+name=["']robots["'][^>]*noindex/i.test(html)) {
  problems.push('page is <meta name="robots" content="noindex"> but it is listed in sitemap.xml; build the edition as indexable');
}
if (!/<link[^>]+rel=["']canonical["']/i.test(html)) warnings.push('no <link rel="canonical"> in head');
if (!/<title>[^<]+<\/title>/.test(html)) problems.push('no <title>');

// Root-relative references to the edition's own files that are not under the prefix.
const escaped = own.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
if (escaped.length) {
  const bad = new RegExp(`(?:["'(=\\s])(${escaped.join('|')})`, 'g');
  for (const f of walk(dir).filter((p) => /\.(html|js|css)$/.test(p))) {
    const text = readFileSync(f, 'utf-8');
    const hits = new Set();
    for (const m of text.matchAll(bad)) {
      // prefix itself begins with '/disclosures/', which is not one of our dirs, so a
      // reference under the prefix never matches: the char before '/_astro/' is '/'.
      hits.add(m[1]);
    }
    if (hits.size) problems.push(`${f.slice(dir.length + 1)}: root-relative refs ${[...hits].join(', ')} (not under ${prefix})`);
  }
}
for (const w of warnings) console.warn(`prepare: warning: ${w}`);
if (problems.length) {
  for (const p of problems) console.error(`prepare: FAIL: ${p}`);
  process.exit(1);
}
console.log('prepare: ok');
