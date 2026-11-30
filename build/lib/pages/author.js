'use strict';

/**
 * /author/zubair-malik.html — the complete founder profile.
 *
 * This is the long-form home of the founder content (biography, journey, company,
 * brand identity, photographs, expertise, work and official profiles) linked from
 * the homepage founder section and from the "Explore ZEE-R" panel, so that the
 * important content exists as real HTML rather than only inside the panel.
 */

const { esc, href } = require('../util');
const { page } = require('../layout');
const { btn, icon, breadcrumbs, projectCard, ctaBand } = require('../components');
const { profileBlocks } = require('../explore');
const schema = require('../schema');

function authorPage(site) {
  const { cfg } = site;
  const f = cfg.founder;
  const p = f.profile || {};
  const depth = 1;
  const nameParts = f.name.split(' ');
  const surname = nameParts.length > 1 ? nameParts.pop() : '';
  const givenName = nameParts.join(' ');

  const crumbs = [
    { label: 'Home', href: 'index.html', path: 'index.html' },
    { label: 'About', href: 'about.html', path: 'about.html' },
    { label: f.name, href: 'author/zubair-malik.html', path: 'author/zubair-malik.html' },
  ];

  const facts = (f.facts || [])
    .map((fact) => '<li><span>' + esc(fact.label) + '</span>' + esc(fact.value) + '</li>')
    .join('\n');

  const social = (cfg.social || [])
    .map(
      (item) =>
        '<li><a href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer" aria-label="' +
        esc(cfg.brand.name + ' on ' + item.name) + '">' + icon(item.icon) + '<span>' + esc(item.name) + '</span></a></li>'
    )
    .join('\n');

  const content = [
    '<section class="author-hero">',
    '  <div class="author-hero__glow" aria-hidden="true"></div>',
    '  <div class="container-xxl">',
    '    ' + breadcrumbs(crumbs, depth),
    '    <div class="author-hero__grid">',
    '      <figure class="author-hero__portrait" data-reveal>',
    '        <img src="' + href(depth, f.image) + '" alt="' + esc(f.imageAlt) + '" width="1254" height="1254" fetchpriority="high" decoding="async">',
    '        <figcaption>' + esc(f.name) + ' — ' + esc(f.role) + '</figcaption>',
    '      </figure>',
    '      <div class="author-hero__copy" data-reveal>',
    '        <p class="eyebrow">' + esc(p.eyebrow || 'Founder profile') + '</p>',
    '        <h1 class="author-hero__title">' + esc(givenName) + (surname ? ' <em>' + esc(surname) + '</em>' : '') + '</h1>',
    '        <p class="author-hero__aka">Known as <b>' + esc(f.nickname) + '</b></p>',
    '        <p class="author-hero__role">Founder &amp; CEO, ' + esc(cfg.brand.name) + '</p>',
    '        <p class="author-hero__intro">' + esc(p.intro || f.shortBio) + '</p>',
    '        <div class="author-hero__actions">',
    btn('Explore ZEE-R Innovations', 'index.html', { depth, size: 'lg', icon: 'bi-arrow-up-right' }),
    btn('Contact Zubair', 'contact.html', { depth, variant: 'btn-ghost', size: 'lg', icon: 'bi-envelope' }),
    '        </div>',
    (social ? '        <ul class="author-hero__social">\n' + social + '\n        </ul>' : ''),
    '      </div>',
    '    </div>',
    (facts ? '    <ul class="author-hero__facts" data-reveal>\n' + facts + '\n    </ul>' : ''),
    '  </div>',
    '</section>',

    profileBlocks(cfg, site, depth),

    ctaBand(cfg, {
      depth,
      eyebrow: 'Work with Zubair',
      titleHtml: 'Have a project in mind? <em>Talk to the founder directly.</em>',
      text: cfg.contact.responseTime,
      primaryLabel: 'Start a Project',
    }),
  ].join('\n');

  return page(cfg, {
    depth,
    path: 'author/zubair-malik.html',
    title: 'Zubair Malik (Zee) — Founder of ZEE-R Innovations',
    description:
      'Zee Zubair Malik is the founder and CEO of ZEE-R Innovations. Read his biography, journey, vision, brand identity, expertise and selected work.',
    keywords: [
      'Zee Zubair Malik',
      'Zubair Malik',
      'Zubair Malik ZEE-R Innovations',
      'founder of ZEE-R Innovations',
      'ZEE-R Innovations founder',
      'Zee Malik',
      'digital agency founder Pakistan',
      'web developer Zubair Malik',
    ],
    ogType: 'profile',
    ogTitle: 'Zubair Malik (Zee) — Founder of ZEE-R Innovations',
    ogImage: cfg.site.defaultOgImage,
    active: 'author',
    services: site.services,
    jsonld: [
      schema.organization(cfg),
      schema.person(cfg),
      schema.profilePage(cfg),
      schema.breadcrumb(cfg, crumbs),
    ],
    content,
  });
}

module.exports = { authorPage };
