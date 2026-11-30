'use strict';

/**
 * Blog / insights pages.
 * Nothing is generated while data/articles.json is empty, so there is never an
 * empty section or a placeholder article in the sitemap.
 */

const { esc, href, absoluteUrl } = require('../util');
const { page } = require('../layout');
const { btn, icon, breadcrumbs, pageHero, ctaBand, serviceCard } = require('../components');

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function articleCard(article, depth) {
  const url = href(depth, 'blog/' + article.slug + '.html');
  return (
    '<article class="card-article" data-reveal>' +
    '<a class="card-article__media" href="' + url + '" aria-label="Read ' + esc(article.title) + '">' +
    '<img src="' + href(depth, article.image) + '" alt="' + esc(article.imageAlt || '') + '" width="1184" height="880" loading="lazy" decoding="async">' +
    '</a>' +
    '<div class="card-article__body">' +
    '<p class="card-article__meta">' + esc(article.category) + ' <span>·</span> ' + esc(formatDate(article.published)) + '</p>' +
    '<h2 class="card-article__title"><a href="' + url + '">' + esc(article.title) + '</a></h2>' +
    '<p class="card-article__text">' + esc(article.excerpt) + '</p>' +
    '<a class="link-arrow" href="' + url + '">Read article ' + icon('bi-arrow-right') + '</a>' +
    '</div>' +
    '</article>'
  );
}

function blogIndexPage(site) {
  const { cfg, services, articles } = site;
  const depth = 1;
  const crumbs = [
    { label: 'Home', href: 'index.html', path: 'index.html' },
    { label: 'Insights', href: 'blog/index.html', path: 'blog/index.html' },
  ];

  const content = [
    pageHero({
      depth,
      image: 'assets/images/about/studio.jpg',
      imageAlt: 'The ZEE-R Innovations studio',
      eyebrow: 'Insights',
      titleHtml: 'Notes on building <em>better digital work.</em>',
      text: 'Practical writing on web development, search, branding and marketing — from projects we have actually delivered.',
      breadcrumbs: breadcrumbs(crumbs, depth),
    }),
    '<section class="section blog">',
    '  <div class="container-xxl">',
    '    <div class="grid grid--3">',
    articles.map((a) => '      ' + articleCard(a, depth)).join('\n'),
    '    </div>',
    '  </div>',
    '</section>',
    ctaBand(cfg, { depth, eyebrow: 'Next step', primaryLabel: 'Talk to Us' }),
  ].join('\n');

  return page(cfg, {
    active: 'blog',
    depth,
    path: 'blog/index.html',
    title: 'Insights | ZEE-R Innovations',
    description: 'Practical articles on web development, SEO, branding and digital marketing from the ZEE-R Innovations team.',
    keywords: ['web development insights', 'SEO tips', 'digital marketing articles', 'branding guides'],
    ogImage: 'assets/images/og/og-image.png',
    services,
    jsonld: [{
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'ZEE-R Innovations Insights',
      url: absoluteUrl(cfg.site.siteUrl, 'blog/index.html'),
      description: 'Articles on web development, SEO, branding and digital marketing.',
      blogPost: articles.map((a) => ({
        '@type': 'BlogPosting',
        headline: a.title,
        url: absoluteUrl(cfg.site.siteUrl, 'blog/' + a.slug + '.html'),
        datePublished: a.published,
        author: { '@type': 'Person', name: a.author },
      })),
    }],
    content,
  });
}

function articlePage(site, article) {
  const { cfg, services, articles } = site;
  const depth = 1;
  const crumbs = [
    { label: 'Home', href: 'index.html', path: 'index.html' },
    { label: 'Insights', href: 'blog/index.html', path: 'blog/index.html' },
    { label: article.title, href: 'blog/' + article.slug + '.html', path: 'blog/' + article.slug + '.html' },
  ];
  const related = (article.relatedServices || [])
    .map((slug) => services.find((s) => s.slug === slug))
    .filter(Boolean)
    .slice(0, 3);
  const more = articles.filter((a) => a.slug !== article.slug).slice(0, 3);
  const canonical = absoluteUrl(cfg.site.siteUrl, 'blog/' + article.slug + '.html');

  const content = [
    '<article class="article">',
    '<section class="article-hero">',
    '  <div class="container-xxl">',
    '    ' + breadcrumbs(crumbs, depth),
    '    <p class="eyebrow">' + esc(article.category) + ' — ' + esc(formatDate(article.published)) + '</p>',
    '    <h1 class="article-hero__title">' + esc(article.title) + '</h1>',
    '    <p class="article-hero__intro">' + esc(article.intro || article.excerpt) + '</p>',
    '    <figure class="article-hero__media">',
    '      <img src="' + href(depth, article.image) + '" alt="' + esc(article.imageAlt || '') + '" width="1184" height="880" fetchpriority="high" decoding="async">',
    '    </figure>',
    '  </div>',
    '</section>',
    '<section class="section article-body">',
    '  <div class="container-xxl">',
    '    <div class="article-body__inner">',
    (article.sections || [])
      .map(
        (section) =>
          '      <section class="article-section">' +
          (section.heading ? '<h2>' + esc(section.heading) + '</h2>' : '') +
          (section.paragraphs || []).map((p) => '<p>' + esc(p) + '</p>').join('') +
          '</section>'
      )
      .join('\n'),
    '    </div>',
    '    <div class="article-author">',
    '      <img src="' + href(depth, cfg.founder.image) + '" alt="' + esc(cfg.founder.imageAlt) + '" width="880" height="1184" loading="lazy">',
    '      <div><p class="eyebrow">Written by</p><p class="article-author__name">' + esc(article.author || cfg.founder.name) + '</p>',
    '      <p class="article-author__role">' + esc(cfg.founder.role) + ', ' + esc(cfg.brand.name) + '</p></div>',
    '    </div>',
    '  </div>',
    '</section>',
    related.length
      ? '<section class="section related">\n  <div class="container-xxl">\n    <div class="section-head section-head--split" data-reveal><div class="section-head__main"><p class="eyebrow">Related services</p><h2 class="section-title">Where this work happens.</h2></div></div>\n    <div class="grid grid--3">\n' +
        related.map((s) => '      ' + serviceCard(s, depth, { group: 'article-related' })).join('\n') +
        '\n    </div>\n  </div>\n</section>'
      : '',
    more.length
      ? '<section class="section blog-more">\n  <div class="container-xxl">\n    <div class="section-head section-head--split" data-reveal><div class="section-head__main"><p class="eyebrow">Keep reading</p><h2 class="section-title">More insights.</h2></div></div>\n    <div class="grid grid--3">\n' +
        more.map((a) => '      ' + articleCard(a, depth)).join('\n') +
        '\n    </div>\n  </div>\n</section>'
      : '',
    ctaBand(cfg, { depth, eyebrow: 'Work with us', primaryLabel: 'Start a Project' }),
    '</article>',
  ].filter(Boolean).join('\n');

  return page(cfg, {
    active: 'blog',
    depth,
    path: 'blog/' + article.slug + '.html',
    title: article.seo.title,
    description: article.seo.description,
    keywords: article.seo.keywords || article.keywords,
    ogImage: article.image,
    ogType: 'article',
    preloadImage: article.image,
    services,
    jsonld: [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.seo.description,
        image: absoluteUrl(cfg.site.siteUrl, article.image),
        datePublished: article.published,
        dateModified: article.updated || article.published,
        author: { '@type': 'Person', name: article.author || cfg.founder.name },
        publisher: { '@type': 'Organization', name: cfg.brand.name, url: absoluteUrl(cfg.site.siteUrl, '') },
        mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
        inLanguage: cfg.site.language || 'en',
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: c.label,
          item: absoluteUrl(cfg.site.siteUrl, c.path),
        })),
      },
    ],
    content,
  });
}

module.exports = { blogIndexPage, articlePage };
