'use strict';

/**
 * ZEE-R Innovations static site generator.
 *
 * Reads everything from /data, writes prerendered HTML, sitemap.xml and robots.txt.
 * Run with: npm run build
 */

const fs = require('fs');
const path = require('path');

const { ROOT, readJSON, exists, absoluteUrl, esc } = require('./lib/util');
const { homePage } = require('./lib/pages/home');
const { aboutPage, servicesPage, projectsPage, faqPage, contactPage, notFoundPage } = require('./lib/pages/static');
const { authorPage } = require('./lib/pages/author');
const { servicePage, projectPage, previewPage } = require('./lib/pages/detail');
const { blogIndexPage, articlePage } = require('./lib/pages/article');

const warnings = [];
const written = [];
const pruned = [];

function write(relPath, content) {
  const target = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, 'utf8');
  written.push(relPath);
}

/** Removes generated pages that no longer exist in the data. */
function prune(dirRel, keep) {
  const dir = path.join(ROOT, dirRel);
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).forEach((name) => {
    if (!name.endsWith('.html')) return;
    const rel = dirRel + '/' + name;
    if (keep.has(rel)) return;
    fs.unlinkSync(path.join(ROOT, rel));
    pruned.push(rel);
  });
}

function checkAssets(list, label) {
  list.forEach((asset) => {
    if (!asset) return;
    if (/^https?:/.test(asset)) return;
    if (!exists(asset)) warnings.push(label + ': missing file "' + asset + '"');
  });
}

function validate(site) {
  const { cfg, services, projects, faq, testimonials, stats, articles } = site;

  const slugs = new Set();
  services.forEach((s) => {
    if (slugs.has(s.slug)) warnings.push('services.json: duplicate slug "' + s.slug + '"');
    slugs.add(s.slug);
    checkAssets([s.image, s.heroImage, s.seo && s.seo.ogImage], 'services.json/' + s.slug);
    if (!s.seo || !s.seo.title) warnings.push('services.json/' + s.slug + ': missing seo.title');
  });

  const projectSlugs = new Set();
  projects.forEach((p) => {
    if (projectSlugs.has(p.slug)) warnings.push('projects.json: duplicate slug "' + p.slug + '"');
    projectSlugs.add(p.slug);
    checkAssets([p.image, p.heroImage].concat((p.gallery || []).map((g) => g.src)), 'projects.json/' + p.slug);
    if (p.livePreviewUrl && /^https?:\/\/(example\.com|localhost)/.test(p.livePreviewUrl)) {
      warnings.push('projects.json/' + p.slug + ': livePreviewUrl looks like a placeholder');
    }
  });

  services.forEach((s) => {
    (s.relatedSlugs || []).forEach((slug) => {
      if (!services.some((x) => x.slug === slug)) warnings.push('services.json/' + s.slug + ': related slug "' + slug + '" not found');
    });
  });

  if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(cfg.site.siteUrl)) {
    warnings.push('site-config.json: siteUrl must be a full https URL (currently "' + cfg.site.siteUrl + '")');
  }
  if (/example\.com|yourdomain/i.test(cfg.site.siteUrl)) {
    warnings.push('site-config.json: siteUrl is still the placeholder domain. Update it before deploying.');
  }
  if (!cfg.seo || !cfg.seo.googleSiteVerification) {
    warnings.push('site-config.json: seo.googleSiteVerification is empty (optional, needed for Search Console).');
  }
  if (!cfg.seo || !cfg.seo.googleAnalyticsId) {
    warnings.push('site-config.json: seo.googleAnalyticsId is empty (optional, needed for GA4).');
  }
  if (!faq.items.length) warnings.push('faq.json: no questions found');
  if (!testimonials.length) warnings.push('testimonials.json: no testimonials found');
  if (!stats.length) warnings.push('statistics.json: no statistics found');

  const articleSlugs = new Set();
  articles.forEach((article) => {
    if (!article.slug || articleSlugs.has(article.slug)) warnings.push('articles.json: missing or duplicate slug "' + article.slug + '"');
    articleSlugs.add(article.slug);
    checkAssets([article.image], 'articles.json/' + article.slug);
    if (!article.seo || !article.seo.title || !article.seo.description) {
      warnings.push('articles.json/' + article.slug + ': missing seo.title or seo.description');
    }
  });

  const founderProfile = cfg.founder.profile || {};
  checkAssets(
    [cfg.founder.image].concat((founderProfile.gallery || []).map((shot) => shot.src)),
    'site-config.json/founder'
  );
  if (!cfg.founder.name) warnings.push('site-config.json: founder.name is empty');
  if (!founderProfile.biography || !founderProfile.biography.length) {
    warnings.push('site-config.json: founder.profile.biography is empty (used by the founder profile page)');
  }
  (founderProfile.gallery || []).forEach((shot) => {
    if (!shot.alt) warnings.push('site-config.json/founder: gallery image "' + shot.src + '" is missing alt text');
  });

  const titles = new Map();
  site.pages.forEach((p) => {
    if (titles.has(p.title)) warnings.push('Duplicate page title: "' + p.title + '" on ' + p.path + ' and ' + titles.get(p.title));
    titles.set(p.title, p.path);
  });
}

function sitemapEntry(cfg, entry, today) {
  const images = (entry.images || [])
    .map(
      (image) =>
        '    <image:image>\n' +
        '      <image:loc>' + esc(absoluteUrl(cfg.site.siteUrl, image.src)) + '</image:loc>\n' +
        (image.title ? '      <image:title>' + esc(image.title) + '</image:title>\n' : '') +
        (image.caption ? '      <image:caption>' + esc(image.caption) + '</image:caption>\n' : '') +
        '    </image:image>'
    )
    .join('\n');

  return (
    '  <url>\n' +
    '    <loc>' + absoluteUrl(cfg.site.siteUrl, entry.path === 'index.html' ? '' : entry.path) + '</loc>\n' +
    '    <lastmod>' + (entry.lastmod || today) + '</lastmod>\n' +
    '    <changefreq>' + entry.changefreq + '</changefreq>\n' +
    '    <priority>' + entry.priority + '</priority>\n' +
    (images ? images + '\n' : '') +
    '  </url>'
  );
}

function sitemap(cfg, entries) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = entries.map((entry) => sitemapEntry(cfg, entry, today)).join('\n');

  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
    urls +
    '\n</urlset>\n'
  );
}

function robots(cfg) {
  return [
    '# robots.txt — ' + cfg.brand.name,
    '# Demonstration preview pages (/preview/) are excluded with a noindex meta tag, not a crawl block.',
    '',
    'User-agent: *',
    'Allow: /',
    '',
    'Sitemap: ' + absoluteUrl(cfg.site.siteUrl, 'sitemap.xml'),
    '',
  ].join('\n');
}

function build() {
  warnings.length = 0;
  written.length = 0;
  pruned.length = 0;

  const cfg = readJSON('data/site-config.json');
  const services = readJSON('data/services.json').services.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  const projects = readJSON('data/projects.json').projects.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
  const testimonials = readJSON('data/testimonials.json').testimonials;
  const stats = readJSON('data/statistics.json').stats;
  const faq = readJSON('data/faq.json');
  const articles = (readJSON('data/articles.json').articles || [])
    .slice()
    .sort((a, b) => String(b.published).localeCompare(String(a.published)));

  /* The Insights link only exists once there is at least one real article. */
  if (articles.length && !cfg.nav.some((item) => item.key === 'blog')) {
    cfg.nav.push({ label: 'Insights', href: 'blog/index.html', key: 'blog' });
  }

  const site = { cfg, services, projects, testimonials, stats, faq, articles, pages: [] };

  site.pages = [
    { path: 'index.html', title: cfg.site.defaultTitle },
    { path: 'about.html', title: 'About ZEE-R Innovations | Founded by Zubair Malik' },
    { path: 'author/zubair-malik.html', title: 'Zubair Malik — Founder & CEO of ZEE-R Innovations' },
    { path: 'services.html', title: 'Services | Web, Software, Marketing & Branding — ZEE-R' },
    { path: 'projects.html', title: 'Projects & Portfolio | ZEE-R Innovations' },
    { path: 'faq.html', title: 'Frequently Asked Questions | ZEE-R Innovations' },
    { path: 'contact.html', title: 'Contact ZEE-R Innovations | Start a Project' },
  ]
    .concat(services.map((s) => ({ path: 'service/' + s.slug + '.html', title: s.seo.title })))
    .concat(projects.map((p) => ({ path: 'project/' + p.slug + '.html', title: p.seo.title })))
    .concat(articles.length ? [{ path: 'blog/index.html', title: 'Insights | ZEE-R Innovations' }] : [])
    .concat(articles.map((a) => ({ path: 'blog/' + a.slug + '.html', title: a.seo.title })));

  validate(site);

  write('index.html', homePage(site));
  write('about.html', aboutPage(site));
  write('services.html', servicesPage(site));
  write('projects.html', projectsPage(site));
  write('faq.html', faqPage(site));
  write('contact.html', contactPage(site));
  write('author/zubair-malik.html', authorPage(site));
  write('404.html', notFoundPage(site));

  services.forEach((service) => write('service/' + service.slug + '.html', servicePage(site, service)));
  projects.forEach((project) => {
    write('project/' + project.slug + '.html', projectPage(site, project));
    if (project.livePreviewUrl) write('preview/' + project.slug + '.html', previewPage(site, project));
  });

  if (articles.length) {
    write('blog/index.html', blogIndexPage(site));
    articles.forEach((article) => write('blog/' + article.slug + '.html', articlePage(site, article)));
  }

  /* Founder portrait + profile gallery feed the image sitemap so every photograph is indexable. */
  const founderGallery = (cfg.founder.profile && cfg.founder.profile.gallery) || [];
  const identityImages = [{ src: cfg.founder.image, title: cfg.founder.name + ' — Founder & CEO, ' + cfg.brand.name, caption: cfg.site.defaultDescription }]
    .concat(founderGallery.map((shot) => ({ src: shot.src, title: shot.alt, caption: shot.caption || shot.alt })))
    .filter((image, index, list) => image.src && list.findIndex((item) => item.src === image.src) === index);

  const sitemapEntries = [
    { path: 'index.html', changefreq: 'weekly', priority: '1.0', images: identityImages },
    { path: 'services.html', changefreq: 'monthly', priority: '0.9' },
    { path: 'projects.html', changefreq: 'monthly', priority: '0.9' },
    { path: 'contact.html', changefreq: 'yearly', priority: '0.8' },
    { path: 'about.html', changefreq: 'monthly', priority: '0.7' },
    { path: 'author/zubair-malik.html', changefreq: 'monthly', priority: '0.7' },
    { path: 'faq.html', changefreq: 'monthly', priority: '0.6' },
  ]
    .concat(services.map((s) => ({ path: 'service/' + s.slug + '.html', changefreq: 'monthly', priority: '0.8' })))
    .concat(projects.map((p) => ({ path: 'project/' + p.slug + '.html', changefreq: 'yearly', priority: '0.7' })))
    .concat(articles.length ? [{ path: 'blog/index.html', changefreq: 'weekly', priority: '0.7' }] : [])
    .concat(
      articles.map((a) => ({
        path: 'blog/' + a.slug + '.html',
        changefreq: 'monthly',
        priority: '0.6',
        lastmod: a.updated || a.published,
      }))
    );

  write('sitemap.xml', sitemap(cfg, sitemapEntries));
  write('robots.txt', robots(cfg));

  /* Drop pages whose data was removed so no orphan URL stays live. */
  prune('service', new Set(services.map((s) => 'service/' + s.slug + '.html')));
  prune('project', new Set(projects.map((p) => 'project/' + p.slug + '.html')));
  prune('preview', new Set(projects.filter((p) => p.livePreviewUrl).map((p) => 'preview/' + p.slug + '.html')));
  prune('blog', new Set(articles.length ? ['blog/index.html'].concat(articles.map((a) => 'blog/' + a.slug + '.html')) : []));
  prune('author', new Set(['author/zubair-malik.html']));

  return {
    written: written.slice(),
    pruned: pruned.slice(),
    warnings: warnings.slice(),
    services: services.length,
    projects: projects.length,
    articles: articles.length,
  };
}

if (require.main === module) {
  const result = build();
  console.log('\nZEE-R Innovations — build complete');
  console.log('  pages written : ' + result.written.length + ' (' + result.services + ' services, ' + result.projects + ' projects, ' + result.articles + ' articles)');
  if (result.pruned.length) console.log('  stale removed : ' + result.pruned.join(', '));
  console.log('  sitemap       : sitemap.xml');
  console.log('  robots        : robots.txt');
  if (result.warnings.length) {
    console.log('\n  Warnings (' + result.warnings.length + '):');
    result.warnings.forEach((w) => console.log('   - ' + w));
  } else {
    console.log('  Warnings      : none');
  }
  console.log('');
}

module.exports = { build };
