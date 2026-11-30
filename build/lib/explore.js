'use strict';

/**
 * "Explore ZEE-R" — the interactive founder and company detail experience.
 *
 * The panel is server-rendered into index.html (not injected by JavaScript), so
 * the founder and company content is present in the crawlable HTML. The complete
 * long-form profile lives at /author/zubair-malik.html, which the panel links to.
 *
 * Shared between:
 *   - the homepage founder section (trigger + modal)   → pages/home.js
 *   - the founder profile page /author/zubair-malik.html → pages/author.js
 */

const { esc, href } = require('./util');
const { btn, icon, projectCard } = require('./components');

function paragraphs(list, cls) {
  return (list || [])
    .map((text) => '<p' + (cls ? ' class="' + cls + '"' : '') + '>' + esc(text) + '</p>')
    .join('\n');
}

/* ------------------------------------------------------- Founder section */

function exploreTrigger(cfg, depth) {
  return [
    '<div class="founder__explore">',
    '  <p class="founder__explore-text">Discover the vision, journey and innovation behind ZEE-R Innovations.</p>',
    '  <div class="founder__explore-actions">',
    '    <button class="btn btn-solid founder__explore-btn" type="button" data-bs-toggle="modal" data-bs-target="#exploreModal" aria-controls="exploreModal" aria-haspopup="dialog">Explore ZEE-R ' + icon('bi-arrow-up-right', 'btn__icon') + '</button>',
    '  </div>',
    '</div>',
  ].join('\n');
}

/* --------------------------------------------------------------- Gallery */

/**
 * Gallery items with no `src` render as a branded placeholder slot, ready for a
 * photograph to be dropped in from data/site-config.json later. Placeholders are
 * not clickable and are skipped by the lightbox.
 */
function gallery(profile, depth) {
  const shots = (profile && profile.gallery) || [];
  if (!shots.length) return '';

  const real = shots.filter((shot) => shot && shot.src);
  let index = -1;

  const items = shots
    .filter(Boolean)
    .map((shot) => {
      if (!shot.src) {
        return (
          '    <li class="explore-gallery__item explore-gallery__item--empty">' +
          '<div class="explore-gallery__placeholder"><span class="explore-gallery__monogram">' + esc((profile && profile.monogram) || 'ZM') + '</span>' +
          '<span class="explore-gallery__placeholder-note">Photograph to be added</span></div>' +
          '<span class="explore-gallery__caption">' + esc(shot.caption) + '</span></li>'
        );
      }

      index += 1;
      /* Tall photographs get their own class so faces are not cropped at the centre. */
      const portrait = Number(shot.height) > Number(shot.width);
      return (
        '    <li class="explore-gallery__item' + (index === 0 ? ' explore-gallery__item--wide' : '') + (portrait ? ' explore-gallery__item--portrait' : '') + '">' +
        '<button class="explore-gallery__button" type="button" data-explore-shot="' + index + '" aria-label="View photograph: ' + esc(shot.caption) + '">' +
        '<span class="explore-gallery__media"><img src="' + href(depth, shot.src) + '" alt="' + esc(shot.alt) + '" width="' + Number(shot.width || 1600) + '" height="' + Number(shot.height || 1065) + '" loading="lazy" decoding="async"></span>' +
        '<span class="explore-gallery__caption">' + esc(shot.caption) + '</span>' +
        '</button></li>'
      );
    })
    .join('\n');

  const viewer = real.length
    ? [
        '  <div class="explore-viewer" data-explore-viewer role="dialog" aria-modal="true" aria-label="Photograph viewer" hidden>',
        '    <div class="explore-viewer__bar">',
        '      <span class="explore-viewer__count" data-explore-viewer-count aria-live="polite"></span>',
        '      <button class="explore-viewer__btn" type="button" data-explore-viewer-close aria-label="Close photograph">' + icon('bi-x-lg') + '</button>',
        '    </div>',
        '    <figure class="explore-viewer__figure">',
        '      <img data-explore-viewer-img src="' + href(depth, real[0].src) + '" alt="" width="' + Number(real[0].width || 1600) + '" height="' + Number(real[0].height || 1065) + '" decoding="async">',
        '      <figcaption class="explore-viewer__caption" data-explore-viewer-caption></figcaption>',
        '    </figure>',
        '    <div class="explore-viewer__nav">',
        '      <button class="explore-viewer__btn" type="button" data-explore-viewer-prev aria-label="Previous photograph">' + icon('bi-arrow-left') + '</button>',
        '      <button class="explore-viewer__btn" type="button" data-explore-viewer-next aria-label="Next photograph">' + icon('bi-arrow-right') + '</button>',
        '    </div>',
        '  </div>',
      ].join('\n')
    : '';

  return [
    '<div class="explore-gallery-wrap" data-explore-gallery-wrap>',
    '  <ul class="explore-gallery" data-explore-gallery>',
    items,
    '  </ul>',
    viewer,
    '</div>',
  ]
    .filter(Boolean)
    .join('\n');
}

function socialList(cfg) {
  return (cfg.social || [])
    .map(
      (item) =>
        '<li><a class="explore__social-link" href="' + esc(item.url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(cfg.brand.name + ' on ' + item.name) + '">' +
        icon(item.icon) + '<span>' + esc(item.name) + '</span></a></li>'
    )
    .join('\n');
}

/* ----------------------------------------------------------- The modal */

function exploreModal(cfg, site, depth) {
  const f = cfg.founder;
  const p = f.profile || {};
  const featured = site.projects.filter((project) => project.featured).slice(0, 3);

  const facts = (f.facts || [])
    .map((fact) => '<li><span>' + esc(fact.label) + '</span>' + esc(fact.value) + '</li>')
    .join('\n');

  const jumps = [
    ['founder', 'About Zubair'],
    ['journey', 'Journey'],
    ['vision', 'Vision'],
    ['brand', 'Brand identity'],
    ['gallery', 'Photographs'],
    ['expertise', 'Expertise'],
    ['work', 'Selected work'],
    ['connect', 'Profiles'],
  ]
    .map(
      (pair) =>
        '<button class="explore__jump-btn" type="button" data-explore-jump="' + pair[0] + '" aria-controls="explore-' + pair[0] + '">' + esc(pair[1]) + '</button>'
    )
    .join('');

  const panelList = [
    { label: 'His vision', icon: 'bi-binoculars', text: (p.company && p.company.vision) || '' },
    { label: 'His mission', icon: 'bi-compass', text: (p.company && p.company.mission) || '' },
  ]
    .filter((panel) => panel.text)
    .map(
      (panel) =>
        '<article class="explore__panel"><span class="explore__panel-icon">' + icon(panel.icon) + '</span>' +
        '<h4 class="explore__panel-title">' + esc(panel.label) + '</h4><p>' + esc(panel.text) + '</p></article>'
    )
    .join('');

  const journey = (p.journey || [])
    .map(
      (step) =>
        '<li><span class="explore__timeline-period">' + esc(step.period) + '</span>' +
        '<div><h4>' + esc(step.title) + '</h4><p>' + esc(step.text) + '</p></div></li>'
    )
    .join('\n');

  const expertise = (p.expertise || [])
    .map(
      (item) =>
        '<li><h4>' + esc(item.title) + '</h4><p>' + esc(item.text) + '</p></li>'
    )
    .join('\n');

  const services = site.services
    .map(
      (service) =>
        '<li><a href="' + href(depth, 'service/' + service.slug + '.html') + '">' + icon(service.icon) + '<span>' + esc(service.title) + '</span></a></li>'
    )
    .join('\n');

  const work = featured
    .map(
      (project) =>
        '<li><a class="explore__work" href="' + href(depth, 'project/' + project.slug + '.html') + '">' +
        '<span class="explore__work-media"><img src="' + href(depth, project.image) + '" alt="' + esc(project.imageAlt) + '" width="1184" height="880" loading="lazy" decoding="async"></span>' +
        '<span class="explore__work-body"><span class="explore__work-meta">' + esc(project.category) + ' · ' + esc(project.year) + '</span>' +
        '<span class="explore__work-title">' + esc(project.title) + '</span>' +
        '<span class="explore__work-text">' + esc(project.shortDescription) + '</span></span></a></li>'
    )
    .join('\n');

  const achievements = (p.achievements || [])
    .slice(0, 4)
    .map((item) => '<li>' + icon('bi-check2') + '<span>' + esc(item) + '</span></li>')
    .join('\n');

  return [
    '<div class="modal fade explore" id="exploreModal" tabindex="-1" aria-labelledby="exploreTitle" aria-hidden="true">',
    '  <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-fullscreen-md-down explore__dialog">',
    '    <div class="modal-content explore__content">',
    '      <div class="explore__topbar">',
    '        <span class="explore__brand"><img src="' + href(depth, cfg.brand.logoPath) + '" alt="" width="34" height="34" decoding="async"><span><b>ZEE-R</b><i>Innovations</i></span></span>',
    '        <span class="explore__topbar-note">Founder profile</span>',
    '        <button class="modal-close explore__close" type="button" data-bs-dismiss="modal" aria-label="Close Explore ZEE-R">' + icon('bi-x-lg') + '</button>',
    '      </div>',
          /* data-lenis-prevent-* keeps Lenis from swallowing wheel/touch events so the panel scrolls natively with a trackpad. */
    '      <div class="modal-body explore__body" data-lenis-prevent-wheel data-lenis-prevent-touch>',
    '        <header class="explore__hero">',
    '          <figure class="explore__portrait">',
    '            <img src="' + href(depth, f.image) + '" alt="' + esc(f.imageAlt) + '" width="1254" height="1254" decoding="async">',
    '            <figcaption>Zee Zubair Malik — Founder of ZEE-R Innovations</figcaption>',
    '          </figure>',
    '          <div class="explore__hero-copy">',
    '            <p class="eyebrow">Founder of ZEE-R Innovations</p>',
    '            <h2 class="explore__name" id="exploreTitle">' + esc(f.name) + '</h2>',
    '            <p class="explore__aka">Known as <b>' + esc(f.nickname) + '</b> — Founder &amp; CEO, ' + esc(cfg.brand.name) + '</p>',
    '            <p class="explore__intro">' + esc(p.intro || f.shortBio) + '</p>',
    (facts ? '            <ul class="explore__facts">\n' + facts + '\n            </ul>' : ''),
    '          </div>',
    '        </header>',
    '        <nav class="explore__jump" aria-label="Explore the founder profile">' + jumps + '</nav>',
    '        <section class="explore__block" id="explore-founder" aria-labelledby="explore-founder-title">',
    '          <p class="explore__label">About Zubair</p>',
    '          <h3 class="explore__heading" id="explore-founder-title">Zee Zubair Malik, founder of ' + esc(cfg.brand.name) + '</h3>',
    '          <div class="explore__prose">',
    paragraphs((p.biography || []).slice(0, 3)),
    '          </div>',
    (f.tagline ? '          <p class="explore__quote">' + esc(f.tagline) + '</p>' : ''),
    '          <a class="link-arrow" href="' + href(depth, 'author/zubair-malik.html') + '">Read the complete profile of Zubair Malik ' + icon('bi-arrow-right') + '</a>',
    '        </section>',
    (journey
      ? '        <section class="explore__block" id="explore-journey" aria-labelledby="explore-journey-title">\n' +
        '          <p class="explore__label">The journey</p>\n' +
        '          <h3 class="explore__heading" id="explore-journey-title">Zubair Malik&rsquo;s journey to ' + esc(cfg.brand.name) + '</h3>\n' +
        '          <ol class="explore__timeline">\n' + journey + '\n          </ol>\n' +
        '        </section>'
      : ''),
    (panelList
      ? '        <section class="explore__block" id="explore-vision" aria-labelledby="explore-vision-title">\n' +
        '          <p class="explore__label">Direction</p>\n' +
        '          <h3 class="explore__heading" id="explore-vision-title">What Zubair wants ' + esc(cfg.brand.name) + ' to be</h3>\n' +
        '          <div class="explore__panels">' + panelList + '</div>\n' +
        '        </section>'
      : ''),
    (p.brand
      ? '        <section class="explore__block" id="explore-brand" aria-labelledby="explore-brand-title">\n' +
        '          <p class="explore__label">The identity he built</p>\n' +
        '          <h3 class="explore__heading" id="explore-brand-title">' + esc(p.brand.title) + '</h3>\n' +
        '          <div class="explore__prose">' + paragraphs(p.brand.text) + '</div>\n' +
        (p.brand.points && p.brand.points.length
          ? '          <ul class="explore__points">\n' + p.brand.points.map((point) => '            <li>' + icon('bi-dot') + '<span>' + esc(point) + '</span></li>').join('\n') + '\n          </ul>\n'
          : '') +
        '        </section>'
      : ''),
    (p.gallery && p.gallery.length
      ? '        <section class="explore__block" id="explore-gallery" aria-labelledby="explore-gallery-title">\n' +
        '          <p class="explore__label">Photographs</p>\n' +
        '          <h3 class="explore__heading" id="explore-gallery-title">The founder, the brand and the studio</h3>\n' +
        '          <p class="explore__note">Photographs of Zubair Malik along with the brand and studio assets, supplied by ZEE-R Innovations. Select any photograph to view it larger.</p>\n' +
        gallery(p, depth) + '\n' +
        '        </section>'
      : ''),
    '        <section class="explore__block" id="explore-expertise" aria-labelledby="explore-expertise-title">',
    '          <p class="explore__label">Services &amp; expertise</p>',
    '          <h3 class="explore__heading" id="explore-expertise-title">What Zubair leads personally</h3>',
    (expertise ? '          <ul class="explore__expertise">\n' + expertise + '\n          </ul>' : ''),
    '          <ul class="explore__services">' + services + '</ul>',
    '        </section>',
    '        <section class="explore__block" id="explore-work" aria-labelledby="explore-work-title">',
    '          <p class="explore__label">Selected work</p>',
    '          <h3 class="explore__heading" id="explore-work-title">Projects Zubair built &amp; led</h3>',
    (achievements ? '          <ul class="explore__achievements">\n' + achievements + '\n          </ul>' : ''),
    (work ? '          <ul class="explore__work-grid">\n' + work + '\n          </ul>' : ''),
    '        </section>',
    '        <section class="explore__block" id="explore-connect" aria-labelledby="explore-connect-title">',
    '          <p class="explore__label">Official profiles</p>',
    '          <h3 class="explore__heading" id="explore-connect-title">Follow Zubair Malik and the studio</h3>',
    '          <ul class="explore__social">' + socialList(cfg) + '</ul>',
    '          <p class="explore__note">Reach the studio at <a href="mailto:' + esc(cfg.contact.email) + '">' + esc(cfg.contact.email) + '</a> or <a href="tel:' + esc(cfg.contact.phoneHref) + '">' + esc(cfg.contact.phone) + '</a>.</p>',
    '        </section>',
    '        <footer class="explore__footer">',
    '          <div class="explore__footer-copy">',
    '            <p class="eyebrow">The studio</p>',
    '            <p class="explore__footer-title">Explore the main ' + esc(cfg.brand.name) + ' website.</p>',
    '          </div>',
    '          <div class="explore__footer-actions">',
    btn('Visit ZEE-R Innovations', 'index.html', { depth, icon: 'bi-arrow-up-right' }),
    btn('Work With Us', 'contact.html', { depth, variant: 'btn-ghost' }),
    '          </div>',
    '        </footer>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</div>',
  ]
    .filter(Boolean)
    .join('\n');
}

/* --------------------------------------------- Founder profile page body */

function profileBlocks(cfg, site, depth) {
  const f = cfg.founder;
  const p = f.profile || {};

  const facts = (f.facts || [])
    .map((fact) => '<li><span>' + esc(fact.label) + '</span>' + esc(fact.value) + '</li>')
    .join('\n');

  const journey = (p.journey || [])
    .map(
      (step) =>
        '<li><span class="profile-journey__period">' + esc(step.period) + '</span>' +
        '<div><h3>' + esc(step.title) + '</h3><p>' + esc(step.text) + '</p></div></li>'
    )
    .join('\n');

  const expertise = (p.expertise || [])
    .map((item) => '<article class="panel panel--plain"><h3 class="panel__title">' + esc(item.title) + '</h3><p>' + esc(item.text) + '</p></article>')
    .join('\n');

  const services = site.services
    .map(
      (service) =>
        '<li><a href="' + href(depth, 'service/' + service.slug + '.html') + '">' + icon(service.icon) + '<span>' + esc(service.title) + '</span>' + icon('bi-arrow-up-right') + '</a></li>'
    )
    .join('\n');

  const achievements = (p.achievements || [])
    .map((item) => '<li>' + icon('bi-check2') + '<span>' + esc(item) + '</span></li>')
    .join('\n');

  const projects = site.projects
    .filter((project) => project.featured)
    .slice(0, 3)
    .map((project) => projectCard(project, depth))
    .join('\n');

  return [
    '<section class="section profile-bio" id="biography">',
    '  <div class="container-xxl">',
    '    <div class="profile-bio__grid">',
    '      <div data-reveal>',
    '        <p class="eyebrow">Founder introduction</p>',
    '        <h2 class="section-title">The person behind <em>ZEE-R Innovations.</em></h2>',
    '      </div>',
    '      <div class="profile-bio__body" data-reveal>',
    '        <p class="profile-bio__lead">' + esc(p.intro || f.shortBio) + '</p>',
    paragraphs(p.biography || []),
    '      </div>',
    '    </div>',
    (facts ? '    <ul class="profile-facts" data-reveal>\n' + facts + '\n    </ul>' : ''),
    '  </div>',
    '</section>',

    (journey
      ? '<section class="section profile-journey" id="journey">\n' +
        '  <div class="container-xxl">\n' +
        '    <div class="section-head section-head--split" data-reveal><div class="section-head__main"><p class="eyebrow">The journey</p>' +
        '<h2 class="section-title">From a held idea to <em>a working studio.</em></h2></div>' +
        '<p class="section-text">No outside investment, no borrowed credibility — a company built one project at a time.</p></div>\n' +
        '    <ol class="profile-journey__list">\n' + journey + '\n    </ol>\n' +
        '  </div>\n' +
        '</section>'
      : ''),

    (p.company
      ? '<section class="section profile-company" id="company">\n' +
        '  <div class="container-xxl">\n' +
        '    <div class="profile-company__grid">\n' +
        '      <div data-reveal>\n' +
        '        <p class="eyebrow">The company</p>\n' +
        '        <h2 class="section-title">' + esc(cfg.brand.name) + '</h2>\n' +
        '        <div class="profile-company__copy">' + paragraphs(p.company.intro) + '</div>\n' +
        '      </div>\n' +
        '      <div class="grid grid--2" data-reveal>\n' +
        '        <article class="panel"><span class="panel__icon">' + icon('bi-binoculars') + '</span><h3 class="panel__title">Our vision</h3><p>' + esc(p.company.vision) + '</p></article>\n' +
        '        <article class="panel"><span class="panel__icon">' + icon('bi-compass') + '</span><h3 class="panel__title">Our mission</h3><p>' + esc(p.company.mission) + '</p></article>\n' +
        '      </div>\n' +
        '    </div>\n' +
        '  </div>\n' +
        '</section>'
      : ''),

    (p.brand
      ? '<section class="section profile-brand" id="brand-identity">\n' +
        '  <div class="container-xxl">\n' +
        '    <div class="profile-brand__grid">\n' +
        '      <div data-reveal>\n' +
        '        <p class="eyebrow">Brand identity</p>\n' +
        '        <h2 class="section-title">' + esc(p.brand.title) + '</h2>\n' +
        '        <div class="profile-brand__copy">' + paragraphs(p.brand.text) + '</div>\n' +
        '      </div>\n' +
        '      <ul class="profile-brand__points" data-reveal>\n' +
        (p.brand.points || []).map((point) => '        <li>' + icon('bi-dot') + '<span>' + esc(point) + '</span></li>').join('\n') +
        '\n      </ul>\n' +
        '    </div>\n' +
        '  </div>\n' +
        '</section>'
      : ''),

    (p.gallery && p.gallery.length
      ? '<section class="section profile-gallery" id="photographs">\n' +
        '  <div class="container-xxl">\n' +
        '    <div class="section-head section-head--split" data-reveal><div class="section-head__main"><p class="eyebrow">Photographs</p>' +
        '<h2 class="section-title">The founder, the brand <em>and the studio.</em></h2></div>' +
        '<p class="section-text">Photographs and brand assets supplied by ZEE-R Innovations. Select any image to view it larger.</p></div>\n' +
        gallery(p, depth) + '\n' +
        '  </div>\n' +
        '</section>'
      : ''),

    '<section class="section profile-expertise" id="expertise">',
    '  <div class="container-xxl">',
    '    <div class="section-head section-head--split" data-reveal><div class="section-head__main"><p class="eyebrow">Services &amp; expertise</p>' +
      '<h2 class="section-title">What Zubair leads <em>personally.</em></h2></div>' +
      '<p class="section-text">Strategy, design direction and engineering are held in one pair of hands, then documented properly at handover.</p></div>',
    '    <div class="grid grid--4">',
    expertise,
    '    </div>',
    '    <ul class="profile-services" data-reveal>',
    services,
    '    </ul>',
    '  </div>',
    '</section>',

    '<section class="section profile-work" id="selected-work">',
    '  <div class="container-xxl">',
    '    <div class="section-head section-head--split" data-reveal><div class="section-head__main"><p class="eyebrow">Selected work</p>' +
      '<h2 class="section-title">Projects <em>and achievements.</em></h2></div>' +
      '<p class="section-text">Platforms, management systems and an online store, each built and handed over by the studio.</p></div>',
    (achievements ? '    <ul class="explore__achievements profile-work__achievements" data-reveal>\n' + achievements + '\n    </ul>' : ''),
    '    <div class="projects-grid projects-grid--featured">',
    projects,
    '    </div>',
    '    <div class="section-foot">',
    btn('See All Projects', 'projects.html', { depth, variant: 'btn-ghost', icon: 'bi-arrow-right' }),
    '    </div>',
    '  </div>',
    '</section>',

    '<section class="section profile-social" id="profiles">',
    '  <div class="container-xxl">',
    '    <div class="profile-social__inner" data-reveal>',
    '      <div>',
    '        <p class="eyebrow">Official profiles</p>',
    '        <h2 class="section-title">Follow ZEE-R Innovations</h2>',
    '        <p class="section-text">Studio updates, new work and the occasional look inside a build.</p>',
    '      </div>',
    '      <ul class="explore__social">' + socialList(cfg) + '</ul>',
    '    </div>',
    '  </div>',
    '</section>',
  ]
    .filter(Boolean)
    .join('\n');
}

module.exports = { exploreTrigger, exploreModal, gallery, profileBlocks };
