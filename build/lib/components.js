'use strict';

const { esc, href, telHref, whatsappHref, initials } = require('./util');

function icon(name, cls) {
  return '<i class="bi ' + esc(name) + (cls ? ' ' + cls : '') + '" aria-hidden="true"></i>';
}

function btn(label, target, opts) {
  const o = opts || {};
  const depth = o.depth || 0;
  const classes = ['btn', o.variant || 'btn-solid'].concat(o.size ? ['btn-' + o.size] : []).concat(o.className || []);
  const external = /^https?:/.test(target) || o.external;
  const attrs = [
    'class="' + classes.join(' ') + '"',
    'href="' + esc(external ? target : href(depth, target)) + '"',
    o.ariaLabel ? 'aria-label="' + esc(o.ariaLabel) + '"' : '',
    external ? 'target="_blank" rel="noopener noreferrer"' : '',
    o.attrs || '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    '<a ' + attrs + '>' + esc(label) + (o.icon ? ' ' + icon(o.icon, 'btn__icon') : '') + '</a>'
  );
}

function sectionHead(opts) {
  const o = opts || {};
  return [
    '<div class="section-head' + (o.split ? ' section-head--split' : '') + (o.center ? ' section-head--center' : '') + '"' + (o.reveal === false ? '' : ' data-reveal') + '>',
    '  <div class="section-head__main">',
    o.eyebrow ? '    <p class="eyebrow">' + esc(o.eyebrow) + '</p>' : '',
    '    <h2 class="section-title">' + (o.titleHtml || esc(o.title || '')) + '</h2>',
    '  </div>',
    o.text ? '  <p class="section-text">' + esc(o.text) + '</p>' : '',
    o.aside || '',
    '</div>',
  ]
    .filter(Boolean)
    .join('\n');
}

function breadcrumbs(items, depth) {
  const list = items
    .map((item, index) => {
      const isLast = index === items.length - 1;
      const content = isLast
        ? '<span aria-current="page">' + esc(item.label) + '</span>'
        : '<a href="' + href(depth, item.href) + '">' + esc(item.label) + '</a>';
      return '<li>' + content + '</li>';
    })
    .join('');
  return '<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>' + list + '</ol></nav>';
}

function pageHero(opts) {
  const o = opts;
  return [
    '<section class="page-hero">',
    '  <div class="page-hero__media">',
    '    <img src="' + href(o.depth, o.image) + '" alt="' + esc(o.imageAlt || '') + '" width="' + (o.width || 1392) + '" height="' + (o.height || 752) + '" fetchpriority="high" decoding="async">',
    '  </div>',
    '  <div class="container-xxl page-hero__inner">',
    o.breadcrumbs ? '    ' + o.breadcrumbs : '',
    '    <div class="page-hero__copy">',
    o.eyebrow ? '      <p class="eyebrow">' + esc(o.eyebrow) + '</p>' : '',
    '      <h1 class="page-hero__title">' + (o.titleHtml || esc(o.title)) + '</h1>',
    o.text ? '      <p class="page-hero__text">' + esc(o.text) + '</p>' : '',
    o.actions ? '      <div class="page-hero__actions">' + o.actions + '</div>' : '',
    '    </div>',
    o.scrollHref
      ? '    <a class="hero__scroll page-hero__scroll" href="' + esc(o.scrollHref) + '"><span class="hero__scroll-line" aria-hidden="true"></span> ' + esc(o.scrollLabel || 'Scroll down') + '</a>'
      : '',
    '  </div>',
    '</section>',
  ]
    .filter(Boolean)
    .join('\n');
}

function serviceCard(service, depth, opts) {
  const o = opts || {};
  const url = href(depth, 'service/' + service.slug + '.html');
  return [
    '<a class="card-service' + (o.className ? ' ' + o.className : '') + '" href="' + url + '" data-reveal data-reveal-group="' + esc(o.group || 'services') + '">',
    '  <span class="card-service__media">',
    '    <img src="' + href(depth, service.image) + '" alt="' + esc(service.imageAlt) + '" width="1184" height="880" loading="lazy" decoding="async">',
    '    <span class="card-service__shade"></span>',
    '    <span class="card-service__icon">' + icon(service.icon) + '</span>',
    '  </span>',
    '  <span class="card-service__body">',
    '    <span class="card-service__meta"><span class="tag">' + esc(service.category) + '</span></span>',
    '    <span class="card-service__title">' + esc(service.title) + '</span>',
    '    <span class="card-service__text">' + esc(service.shortDescription) + '</span>',
    '    <span class="link-arrow">Explore Service ' + icon('bi-arrow-right') + '</span>',
    '  </span>',
    '</a>',
  ].join('\n');
}

function projectCard(project, depth, opts) {
  const o = opts || {};
  const url = href(depth, 'project/' + project.slug + '.html');
  const preview = project.livePreviewUrl ? href(depth, project.livePreviewUrl) : null;
  return [
    '<article class="card-project' + (o.wide ? ' card-project--wide' : '') + '" data-reveal data-category="' + esc(project.category) + '">',
    '  <div class="card-project__media">',
    '    <a href="' + url + '" aria-label="View ' + esc(project.title) + ' case study">',
    '      <img src="' + href(depth, project.image) + '" alt="' + esc(project.imageAlt) + '" width="1184" height="880" loading="lazy" decoding="async">',
    '    </a>',
    '    <span class="card-project__badge">' + esc(project.category) + '</span>',
    '  </div>',
    '  <div class="card-project__body">',
    '    <div class="card-project__meta"><span>' + esc(project.year) + '</span><span>' + esc(project.category) + '</span></div>',
    '    <h3 class="card-project__title"><a href="' + url + '">' + esc(project.title) + '</a></h3>',
    '    <p class="card-project__text">' + esc(project.shortDescription) + '</p>',
    '    <ul class="tag-list">' + project.technologies.slice(0, 4).map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>',
    '    <div class="card-project__actions">',
    '      <a class="link-arrow" href="' + url + '">View Project Details ' + icon('bi-arrow-right') + '</a>',
    preview
      ? '      <a class="link-arrow link-arrow--muted" href="' + preview + '" target="_blank" rel="noopener noreferrer">Live Preview ' + icon('bi-box-arrow-up-right') + '</a>'
      : '',
    '    </div>',
    '  </div>',
    '</article>',
  ]
    .filter(Boolean)
    .join('\n');
}

function statsSection(cfg, stats, depth) {
  const note = cfg.sampleContent && cfg.sampleContent.statistics
    ? '<p class="content-note content-note--center">Illustrative figures — replace them in <code>data/statistics.json</code>.</p>'
    : '';
  return [
    '<section class="stats" aria-label="Company statistics">',
    '  <div class="container-xxl">',
    '    <div class="stats__grid">',
    stats
      .map(
        (stat, i) =>
          '      <div class="stat" data-reveal data-reveal-delay="' + i * 0.08 + '">' +
          '<span class="stat__value" data-counter data-count-to="' + Number(stat.value) + '" data-suffix="' + esc(stat.suffix || '') + '">' + esc(stat.value) + esc(stat.suffix || '') + '</span>' +
          '<span class="stat__label">' + esc(stat.label) + '</span>' +
          '<span class="stat__desc">' + esc(stat.description || '') + '</span>' +
          '</div>'
      )
      .join('\n'),
    '    </div>',
    note,
    '  </div>',
    '</section>',
  ].join('\n');
}

function processSection(cfg) {
  return [
    '<section class="section process" id="process">',
    '  <div class="container-xxl">',
    sectionHead({
      eyebrow: 'How we work',
      title: 'A process built to remove surprises.',
      text: 'Five stages, each with a clear outcome. You always know what is happening, what is next and what we need from you.',
      split: true,
    }),
    '    <ol class="process__list">',
    cfg.process
      .map(
        (step, i) =>
          '      <li class="process__step" data-reveal data-reveal-delay="' + i * 0.06 + '">' +
          '<span class="process__number">' + esc(step.number) + '</span>' +
          '<div class="process__head">' +
          '<span class="process__icon">' + icon(step.icon) + '</span>' +
          '<h3 class="process__title">' + esc(step.title) + '</h3>' +
          '</div>' +
          '<p class="process__text">' + esc(step.description) + '</p>' +
          '</li>'
      )
      .join('\n'),
    '    </ol>',
    '  </div>',
    '</section>',
  ].join('\n');
}

function testimonialsSection(testimonials) {
  return [
    '<section class="section testimonials" id="testimonials">',
    '  <div class="container-xxl">',
    '    <div class="section-head section-head--split" data-reveal>',
    '      <div class="section-head__main">',
    '        <p class="eyebrow">Client feedback</p>',
    '        <h2 class="section-title">What it is like<br><em>to work with us.</em></h2>',
    '      </div>',
    '      <p class="section-text">Sample feedback shown for demonstration. Replace it with real, permissioned client quotes in <code>data/testimonials.json</code>.</p>',
    '    </div>',
    '    <div class="testimonials__slider" data-testimonial-slider>',
    '      <div class="testimonials__track" data-testimonial-track tabindex="0" aria-label="Client testimonials, scrollable">',
    testimonials
      .map(
        (t) =>
          '        <figure class="testimonial">' +
          '<div class="testimonial__stars" aria-label="' + Number(t.rating || 5) + ' out of 5">' + icon('bi-star-fill').repeat(Number(t.rating || 5)) + '</div>' +
          '<blockquote class="testimonial__quote"><p>' + esc(t.message) + '</p></blockquote>' +
          '<figcaption class="testimonial__person">' +
          '<span class="testimonial__avatar" aria-hidden="true">' + esc(initials(t.name)) + '</span>' +
          '<span><span class="testimonial__name">' + esc(t.name) + '</span>' +
          '<span class="testimonial__role">' + esc(t.role) + (t.business ? ', ' + esc(t.business) : '') + '</span></span>' +
          '</figcaption>' +
          '</figure>'
      )
      .join('\n'),
    '      </div>',
    '      <div class="testimonials__controls">',
    '        <button class="slider-btn" type="button" data-slider-prev aria-label="Previous testimonial">' + icon('bi-arrow-left') + '</button>',
    '        <span class="slider-progress"><span class="slider-progress__bar" data-slider-progress></span></span>',
    '        <button class="slider-btn" type="button" data-slider-next aria-label="Next testimonial">' + icon('bi-arrow-right') + '</button>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>',
  ].join('\n');
}

function ctaBand(cfg, opts) {
  const o = opts || {};
  const depth = o.depth || 0;
  return [
    '<section class="cta-band" aria-labelledby="ctaTitle">',
    '  <div class="container-xxl cta-band__inner" data-reveal>',
    '    <div class="cta-band__copy">',
    '      <p class="eyebrow">' + esc(o.eyebrow || 'Next step') + '</p>',
    '      <h2 class="cta-band__title" id="ctaTitle">' + (o.titleHtml || esc(o.title || 'Let\'s talk about what you are building.')) + '</h2>',
    '      <p class="cta-band__text">' + esc(o.text || cfg.contact.responseTime) + '</p>',
    '    </div>',
    '    <div class="cta-band__actions">',
    btn(o.primaryLabel || 'Start a Project', 'contact.html', { depth, size: 'lg', icon: 'bi-arrow-up-right' }),
    btn(cfg.contact.phone, telHref(cfg.contact.phoneHref), { depth, variant: 'btn-ghost', size: 'lg', icon: 'bi-telephone' }),
    '    </div>',
    '  </div>',
    '</section>',
  ].join('\n');
}

function tagList(items, className) {
  return '<ul class="' + (className || 'tag-list') + '">' + items.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>';
}

function contentNote(text, opts) {
  const o = opts || {};
  return '<p class="content-note' + (o.center ? ' content-note--center' : '') + '">' + icon('bi-info-circle') + ' ' + esc(text) + '</p>';
}

function whatsappButton(cfg, label) {
  return (
    '<a class="btn btn-whatsapp" href="' + esc(whatsappHref(cfg)) + '" target="_blank" rel="noopener noreferrer">' +
    icon('bi-whatsapp') + ' ' + esc(label || 'Chat on WhatsApp') + '</a>'
  );
}

function accordion(items, opts) {
  const o = opts || {};
  const prefix = o.prefix || 'faq';
  return (
    '<div class="accordion" data-accordion>' +
    items
      .map((item, index) => {
        const id = prefix + '-' + (index + 1);
        return (
          '<div class="accordion__item" data-faq-item>' +
          '<h3 class="accordion__heading">' +
          '<button class="accordion__trigger" type="button" aria-expanded="false" aria-controls="' + id + '" id="' + id + '-trig" data-accordion-trigger>' +
          '<span>' + esc(item.question) + '</span>' +
          '<span class="accordion__icon" aria-hidden="true">' + icon('bi-plus') + '</span>' +
          '</button></h3>' +
          '<div class="accordion__panel" id="' + id + '" role="region" aria-labelledby="' + id + '-trig">' +
          '<div class="accordion__panel-inner"><p>' + esc(item.answer) + '</p></div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('') +
    '</div>'
  );
}

module.exports = {
  icon,
  btn,
  accordion,
  sectionHead,
  breadcrumbs,
  pageHero,
  serviceCard,
  projectCard,
  statsSection,
  processSection,
  testimonialsSection,
  ctaBand,
  tagList,
  contentNote,
  whatsappButton,
};
