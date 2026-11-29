'use strict';

const { esc, href, emphasize } = require('../util');
const { page } = require('../layout');
const { btn, icon, sectionHead, statsSection, processSection, testimonialsSection, ctaBand } = require('../components');
const { exploreTrigger, exploreModal } = require('../explore');
const schema = require('../schema');

function hero(cfg, depth) {
  const slides = cfg.hero.slides;

  const stage = slides
    .map(
      (slide, index) =>
        '<div class="hero__slide' + (index === 0 ? ' is-active' : '') + '" data-hero-slide aria-hidden="' + (index === 0 ? 'false' : 'true') + '">' +
        '<video class="hero__video" data-hero-video data-src="' + href(depth, slide.video) + '" muted autoplay loop playsinline preload="' + (index === 0 ? 'auto' : 'none') + '" aria-hidden="true" tabindex="-1"></video>' +
        '</div>'
    )
    .join('\n      ');

  const copy = slides
    .map((slide, index) => {
      const tag = index === 0 ? 'h1' : 'h2';
      return (
        '<div class="hero__copy' + (index === 0 ? ' is-active' : '') + '" data-hero-copy aria-hidden="' + (index === 0 ? 'false' : 'true') + '">' +
        '<p class="eyebrow hero__eyebrow">' + esc(slide.eyebrow) + '</p>' +
        '<' + tag + ' class="hero__title">' + emphasize(slide.heading, slide.accent) + '</' + tag + '>' +
        '<p class="hero__text">' + esc(slide.description) + '</p>' +
        '<div class="hero__actions">' +
        btn(slide.primaryCta.label, slide.primaryCta.href, { depth, size: 'lg', icon: 'bi-arrow-right' }) +
        btn(slide.secondaryCta.label, slide.secondaryCta.href, { depth, variant: 'btn-ghost', size: 'lg' }) +
        '</div>' +
        '</div>'
      );
    })
    .join('\n        ');

  const dots = slides
    .map(
      (slide, index) =>
        '<button class="hero__dot' + (index === 0 ? ' is-active' : '') + '" type="button" data-hero-dot="' + index + '" role="tab" aria-selected="' + (index === 0) + '" aria-label="Slide ' + (index + 1) + ': ' + esc(slide.heading) + '">' +
        '<span class="hero__dot-num">0' + (index + 1) + '</span>' +
        '<span class="hero__dot-bar"><span data-hero-bar></span></span>' +
        '</button>'
    )
    .join('\n          ');

  return [
    '<section class="hero" data-hero data-duration="' + Number(cfg.hero.slideDuration || 8000) + '" aria-label="ZEE-R Innovations introduction">',
    '  <div class="hero__stage">',
    '      ' + stage,
    '  </div>',
    '  <div class="hero__scrim" aria-hidden="true"></div>',
    '  <div class="container-xxl hero__inner">',
    '    <div class="hero__copy-wrap">',
    '        ' + copy,
    '    </div>',
    '  </div>',
    '  <div class="container-xxl hero__foot">',
    '    <a class="hero__scroll" href="#stats"><span class="hero__scroll-line" aria-hidden="true"></span> Scroll to explore</a>',
    '    <div class="hero__nav">',
    '      <span class="hero__counter"><span data-hero-current>01</span><span class="hero__counter-sep">/</span><span>' + String(slides.length).padStart(2, '0') + '</span></span>',
    '      <div class="hero__dots" role="tablist" aria-label="Hero slides">',
    '          ' + dots,
    '      </div>',
    '      <div class="hero__arrows">',
    '        <button class="hero__arrow" type="button" data-hero-prev aria-label="Previous slide">' + icon('bi-arrow-left') + '</button>',
    '        <button class="hero__arrow" type="button" data-hero-next aria-label="Next slide">' + icon('bi-arrow-right') + '</button>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>',
  ].join('\n');
}

function introSection(cfg, services, depth) {
  const items = services.slice(0, 4);
  return [
    '<section class="section intro">',
    '  <div class="container-xxl">',
    '    <div class="intro__grid">',
    '      <div class="intro__copy" data-reveal>',
    '        <p class="eyebrow">What we do</p>',
    '        <h2 class="intro__title">One studio for the parts of your business <em>customers actually see.</em></h2>',
    '        <p class="intro__text">Websites, software, brand and campaigns are usually split across four suppliers who never speak to each other. We keep them in one place, so the experience stays consistent from the first click to the final invoice.</p>',
    '        <a class="link-arrow" href="' + href(depth, 'services.html') + '">Explore all services ' + icon('bi-arrow-right') + '</a>',
    '      </div>',
    '      <ul class="intro__list">',
    items
      .map(
        (service) =>
          '        <li class="intro__item" data-reveal><a href="' + href(depth, 'service/' + service.slug + '.html') + '">' +
          '<span class="intro__icon">' + icon(service.icon) + '</span>' +
          '<span class="intro__item-body"><span class="intro__item-title">' + esc(service.title) + '</span>' +
          '<span class="intro__item-text">' + esc(service.shortDescription) + '</span></span>' +
          '<span class="intro__arrow">' + icon('bi-arrow-up-right') + '</span>' +
          '</a></li>'
      )
      .join('\n'),
    '      </ul>',
    '    </div>',
    '    <ul class="capabilities" data-reveal>',
    '      <li class="capabilities__label">Capabilities</li>',
    cfg.capabilities.map((c) => '      <li>' + icon(c.icon) + '<span>' + esc(c.label) + '</span></li>').join('\n'),
    '    </ul>',
    '  </div>',
    '</section>',
  ].join('\n');
}

function founderSection(cfg, depth) {
  const f = cfg.founder;
  const firstName = f.name.split(' ')[0];
  return [
    '<section class="section founder founder--home" id="founder">',
    '  <div class="container-xxl">',
    '    <div class="founder__grid">',
    '      <figure class="founder__portrait" data-reveal>',
    '        <img src="' + href(depth, f.image) + '" alt="' + esc(f.imageAlt) + '" width="880" height="1184" loading="lazy" decoding="async">',
    (f.initials ? '        <span class="founder__monogram" aria-hidden="true">' + esc(f.initials) + '</span>' : ''),
    '      </figure>',
    '      <div class="founder__copy" data-reveal>',
    '        <p class="eyebrow">Meet the founder</p>',
    '        <h2 class="founder__name">' + esc(f.name) + '</h2>',
    (f.fullName ? '        <p class="founder__fullname">' + esc(f.fullName) + '</p>' : ''),
    '        <p class="founder__role">' + esc(f.role) + '</p>',
    '        <p class="founder__bio">' + esc(f.shortBio || f.bio) + '</p>',
    '        ' + exploreTrigger(cfg, depth),
    '        <div class="founder__actions">',
    '          <a class="btn btn-ghost" href="' + esc(f.linkedin) + '" target="_blank" rel="noopener noreferrer">' + icon('bi-linkedin') + ' LinkedIn Profile</a>',
    '          <a class="link-arrow" href="' + href(depth, 'author/zubair-malik.html') + '">More about ' + esc(firstName) + ' ' + icon('bi-arrow-right') + '</a>',
    '        </div>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</section>',
  ].join('\n');
}

function featuredServicesSection(services, depth) {
  const featured = services.filter((s) => s.featured).slice(0, 3);
  return [
    '<section class="section section--services" id="services">',
    '  <div class="container-xxl">',
    sectionHead({
      eyebrow: 'Featured services',
      titleHtml: 'Solutions designed to move your business <em>forward.</em>',
      text: 'From the first idea to the final experience, we create digital solutions that make a difference.',
      split: true,
      aside: '<a class="link-arrow section-head__aside" href="' + href(depth, 'services.html') + '">All services ' + icon('bi-arrow-right') + '</a>',
    }),
    '    <div class="grid grid--3">',
    featured
      .map((s, i) => '      ' + require('../components').serviceCard(s, depth, { group: 'home-services' }))
      .join('\n'),
    '    </div>',
    '    <div class="section-foot">',
    btn('Explore All Services', 'services.html', { depth, variant: 'btn-ghost', icon: 'bi-arrow-right' }),
    '    </div>',
    '  </div>',
    '</section>',
  ].join('\n');
}

function featuredProjectsSection(projects, depth) {
  const featured = projects.filter((p) => p.featured).slice(0, 4);
  const { projectCard } = require('../components');
  return [
    '<section class="section projects-featured" id="work">',
    '  <div class="container-xxl">',
    sectionHead({
      eyebrow: 'Selected work',
      titleHtml: 'Work that speaks <em>for itself.</em>',
      text: 'A closer look at recent projects across commerce, software and brand — built, tested and handed over.',
      split: true,
      aside: '<a class="link-arrow section-head__aside" href="' + href(depth, 'projects.html') + '">All projects ' + icon('bi-arrow-right') + '</a>',
    }),
    '    <div class="projects-grid projects-grid--featured">',
    featured
      .map((p, i) => '      ' + projectCard(p, depth, { wide: i === 0 || i === 3 }))
      .join('\n'),
    '    </div>',
    '    <div class="section-foot">',
    btn('Explore All Projects', 'projects.html', { depth, variant: 'btn-ghost', icon: 'bi-arrow-right' }),
    '    </div>',
    '  </div>',
    '</section>',
  ].join('\n');
}

function showreelSection(cfg, depth) {
  const reel = cfg.showreel;
  return [
    '<section class="section showreel" id="showreel">',
    '  <div class="container-xxl">',
    '    <div class="showreel__head" data-reveal>',
    '      <div>',
    '        <p class="eyebrow">' + esc(reel.eyebrow) + '</p>',
    '        <h2 class="section-title">' + esc(reel.heading) + '</h2>',
    '      </div>',
    '      <p class="section-text">' + esc(reel.description) + '</p>',
    '    </div>',
    '    <div class="showreel__frame" data-video-frame data-reveal>',
    '      <video class="showreel__video" data-video data-src="' + href(depth, reel.video) + '" poster="' + href(depth, reel.poster) + '" muted loop playsinline preload="none" aria-label="ZEE-R Innovations studio showreel"></video>',
    '      <div class="showreel__scrim" aria-hidden="true"></div>',
    '      <button class="showreel__toggle" type="button" data-video-toggle aria-label="Play showreel" aria-pressed="false">' + icon('bi-play-fill') + '</button>',
    '      <p class="showreel__caption">' + esc(reel.caption) + '</p>',
    '    </div>',
    '  </div>',
    '</section>',
  ].join('\n');
}

function homePage(site) {
  const { cfg, services, projects, testimonials, stats } = site;
  const depth = 0;

  const content = [
    hero(cfg, depth),
    statsSection(cfg, stats, depth),
    introSection(cfg, services, depth),
    founderSection(cfg, depth),
    featuredServicesSection(services, depth),
    featuredProjectsSection(projects, depth),
    processSection(cfg),
    testimonialsSection(testimonials),
    showreelSection(cfg, depth),
    ctaBand(cfg, {
      depth,
      eyebrow: 'Start a project',
      titleHtml: 'Tell us what you are building. We will tell you <em>how we would approach it.</em>',
      text: cfg.contact.responseTime,
      primaryLabel: 'Let\'s Discuss Your Project',
    }),
    exploreModal(cfg, site, depth),
  ].join('\n');

  return page(cfg, {
    active: 'home',
    depth,
    path: 'index.html',
    title: cfg.site.defaultTitle,
    description: cfg.site.defaultDescription,
    keywords: [
      'ZEE-R Innovations',
      'Zubair Malik',
      'Zee Zubair Malik',
      'Zubair Malik founder of ZEE-R Innovations',
      'ZEE-R Innovations founder',
      'web development company',
      'software development company',
      'digital marketing agency',
      'branding services',
      'SEO services',
      'digital agency Pakistan',
    ],
    ogImage: cfg.site.defaultOgImage,
    preloadImage: null,
    services,
    jsonld: [schema.organization(cfg), schema.website(cfg), schema.person(cfg)],
    content,
  });
}

module.exports = { homePage };
