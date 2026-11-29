'use strict';

/**
 * Post-build audit: links, assets, metadata, headings and structured data.
 * Run with: npm run check
 */

const fs = require('fs');
const path = require('path');

const { ROOT } = require('./lib/util');

const errors = [];
const notes = [];

function walk(dir, list) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach((entry) => {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') return;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, list);
    else if (entry.name.endsWith('.html')) list.push(full);
  });
  return list;
}

function attr(html, pattern) {
  const match = html.match(pattern);
  return match ? match[1].trim() : null;
}

function all(html, pattern) {
  const out = [];
  let match;
  const regex = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g');
  while ((match = regex.exec(html))) out.push(match);
  return out;
}

function checkFile(file) {
  const html = fs.readFileSync(file, 'utf8');
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  const isPreview = rel.startsWith('preview/');
  const isError = rel === '404.html';

  if (!isPreview) {
    const title = attr(html, /<title>([\s\S]*?)<\/title>/);
    const description = attr(html, /<meta name="description" content="([^"]*)"/);
    const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);

    if (!title) errors.push(rel + ': missing <title>');
    if (!description) errors.push(rel + ': missing meta description');
    if (!canonical) errors.push(rel + ': missing canonical URL');
    if (title && title.length > 65) notes.push(rel + ': title is ' + title.length + ' characters');
    if (description && (description.length < 70 || description.length > 175)) {
      notes.push(rel + ': meta description is ' + description.length + ' characters');
    }

    const h1s = all(html, /<h1[\s>]/);
    if (h1s.length !== 1) errors.push(rel + ': expected exactly one <h1>, found ' + h1s.length);

    const robots = attr(html, /<meta name="robots" content="([^"]*)"/) || '';
    if (isError && !/noindex/.test(robots)) errors.push(rel + ': 404 page should be noindex');

    /* Structured data must be valid JSON. */
    all(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/).forEach((match, index) => {
      try {
        JSON.parse(match[1].replace(/\\u003c/g, '<'));
      } catch (error) {
        errors.push(rel + ': invalid JSON-LD block #' + (index + 1) + ' (' + error.message + ')');
      }
    });
  }

  /* Internal links and assets must resolve. */
  const refs = [];
  all(html, /(?:href|src)="([^"]+)"/).forEach((match) => refs.push(match[1]));
  refs.forEach((ref) => {
    if (!ref || /^(https?:|mailto:|tel:|#|data:)/.test(ref)) return;
    const clean = ref.split('#')[0].split('?')[0];
    if (!clean) return;
    const target = path.resolve(path.dirname(file), clean);
    if (!fs.existsSync(target)) errors.push(rel + ': broken reference "' + ref + '"');
  });

  /* Images need alt text. */
  all(html, /<img\b[^>]*>/).forEach((tag) => {
    const src = attr(tag[0], /src="([^"]*)"/);
    if (!/alt="/.test(tag[0])) errors.push(rel + ': image without alt attribute (' + (src || 'unknown') + ')');
    if (!/width="|height="/.test(tag[0])) notes.push(rel + ': image without dimensions (' + (src || 'unknown') + ')');
  });

  return { rel, title: attr(html, /<title>([\s\S]*?)<\/title>/), description: attr(html, /<meta name="description" content="([^"]*)"/), canonical: attr(html, /<link rel="canonical" href="([^"]*)"/) };
}

function main() {
  const files = walk(ROOT, []).filter((file) => {
    const rel = path.relative(ROOT, file).split(path.sep).join('/');
    /* build/ holds the generator and the OG-image templates, not site pages. */
    return !rel.startsWith('node_modules') && !rel.startsWith('build/');
  });

  const pages = files.map(checkFile).filter(Boolean);

  const titles = new Map();
  const descriptions = new Map();
  const canonicals = new Map();

  pages.forEach((page) => {
    if (!page.title) return;
    if (titles.has(page.title)) errors.push('Duplicate title: "' + page.title + '" (' + page.rel + ' and ' + titles.get(page.title) + ')');
    titles.set(page.title, page.rel);

    if (page.description) {
      if (descriptions.has(page.description)) errors.push('Duplicate description on ' + page.rel + ' and ' + descriptions.get(page.description));
      descriptions.set(page.description, page.rel);
    }

    if (page.canonical) {
      if (canonicals.has(page.canonical)) errors.push('Duplicate canonical on ' + page.rel + ' and ' + canonicals.get(page.canonical));
      canonicals.set(page.canonical, page.rel);
    }
  });

  /* Sitemap URLs must exist as files. */
  const sitemapPath = path.join(ROOT, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) {
    errors.push('sitemap.xml is missing');
  } else {
    const sitemap = fs.readFileSync(sitemapPath, 'utf8');
    const locs = all(sitemap, /<loc>([^<]+)<\/loc>/);
    if (!locs.length) errors.push('sitemap.xml has no <loc> entries');
    locs.forEach((match) => {
      const url = match[1];
      const pathname = url.replace(/^https?:\/\/[^/]+/, '').replace(/^\//, '') || 'index.html';
      if (!fs.existsSync(path.join(ROOT, pathname))) errors.push('sitemap.xml references a missing page: ' + url);
    });
    notes.push('sitemap.xml contains ' + locs.length + ' URLs');

    /* Image sitemap entries must point at real, crawlable image files. */
    const imageLocs = all(sitemap, /<image:loc>([^<]+)<\/image:loc>/);
    imageLocs.forEach((match) => {
      const url = match[1];
      const pathname = url.replace(/^https?:\/\/[^/]+/, '').replace(/^\//, '');
      if (!fs.existsSync(path.join(ROOT, pathname))) errors.push('sitemap.xml references a missing image: ' + url);
    });
    if (imageLocs.length) notes.push('sitemap.xml lists ' + imageLocs.length + ' images');
  }

  const robotsPath = path.join(ROOT, 'robots.txt');
  if (!fs.existsSync(robotsPath)) errors.push('robots.txt is missing');
  else if (!/Sitemap:\s*https?:\/\//.test(fs.readFileSync(robotsPath, 'utf8'))) errors.push('robots.txt does not declare a sitemap');

  console.log('\nZEE-R Innovations — site audit');
  console.log('  HTML pages checked : ' + pages.length);
  console.log('  Unique titles      : ' + titles.size);
  if (notes.length) {
    console.log('\n  Notes:');
    notes.forEach((note) => console.log('   - ' + note));
  }
  if (errors.length) {
    console.log('\n  ERRORS (' + errors.length + '):');
    errors.forEach((error) => console.log('   x ' + error));
    console.log('');
    process.exitCode = 1;
    return;
  }
  console.log('\n  No broken links, missing metadata or invalid JSON-LD found.\n');
}

main();
